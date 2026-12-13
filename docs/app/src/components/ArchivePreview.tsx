export function ArchivePreview({
  sample,
  toolbarOnly,
  dark,
}: {
  sample: string;
  toolbarOnly: boolean;
  dark: boolean;
}) {
  const query = new URLSearchParams({
    theme: dark ? 'dark' : 'light',
    view: toolbarOnly ? 'toolbar' : 'archive',
  });
  return (
    <div id="comparison" className="stages archive-preview">
      <div
        style={{ display: 'contents' }}
        dangerouslySetInnerHTML={{ __html: sample.split('<div class="stage new"')[0] }}
      />
      <div className="stage new">
        <iframe
          title={toolbarOnly ? 'Archive controls' : 'Interactive project archive'}
          src={'/preview/archive/?' + query}
        />
      </div>
    </div>
  );
}
