import { readFile, readdir } from 'node:fs/promises';
import { root } from 'astro:config/server';
import type { APIRoute } from 'astro';
import { thumbnail } from '@/lib/card-visual/thumbnail';
import { blogSamples } from '../../../components/blogSamples';
import { paper, talk } from '../../../components/records';
import {
  blogCardSpec,
  resolveCardVisualSpec,
  getCardVisualPath,
  toPublicationCardVisualInput,
  toTalkCardVisualInput,
} from '@/lib/card-visual';

const covers = new URL('../../public/visual/cards/', root);
export async function getStaticPaths() {
  // The archive displays all projects. Other previews need only the selected records.
  const projects = await readdir(new URL('projects/', covers));
  const paths = new Set(
    projects.filter(name => name.endsWith('.webp')).map(name => 'projects/' + name)
  );
  for (const spec of [
    ...blogSamples(true).map(post => blogCardSpec(post.data.translationId)),
    resolveCardVisualSpec(toPublicationCardVisualInput(paper)),
    resolveCardVisualSpec(toTalkCardVisualInput(talk)),
  ]) {
    for (const theme of ['light', 'dark'] as const) {
      paths.add(getCardVisualPath(spec, theme).slice('/visual/cards/'.length));
    }
  }
  return [...paths].flatMap(path => [
    { params: { path }, props: { path } },
    { params: { path: 'small/' + path }, props: { path, small: true } },
  ]);
}

export const GET: APIRoute = async ({ props }) =>
  props.small
    ? thumbnail(new URL(props.path, covers))
    : new Response(new Uint8Array(await readFile(new URL(props.path, covers))), {
        headers: { 'Content-Type': 'image/webp' },
      });
