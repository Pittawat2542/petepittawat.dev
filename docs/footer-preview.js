// Last two sections of Research first, using its existing styles and data.
document.body.insertAdjacentHTML(
  'afterbegin',
  `    <svg aria-hidden="true" style="position: absolute; width: 0; height: 0">


      <symbol id="i-Boxes" viewBox="0 0 24 24">
        <path
          d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"
        ></path>
        <path d="m7 16.5-4.74-2.85"></path>
        <path d="m7 16.5 5-3"></path>
        <path d="M7 16.5v5.17"></path>
        <path
          d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"
        ></path>
        <path d="m17 16.5-5-3"></path>
        <path d="m17 16.5 4.74-2.85"></path>
        <path d="M17 16.5v5.17"></path>
        <path
          d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"
        ></path>
        <path d="M12 8 7.26 5.15"></path>
        <path d="m12 8 4.74-2.85"></path>
        <path d="M12 13.5V8"></path>
      </symbol>
      <symbol id="i-Activity" viewBox="0 0 24 24">
        <path
          d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"
        ></path>
      </symbol>
      <symbol id="i-ArrowUpRight" viewBox="0 0 24 24">
        <path d="M7 7h10v10"></path>
        <path d="M7 17 17 7"></path>
      </symbol>
      <symbol id="i-FileText" viewBox="0 0 24 24">
        <path
          d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
        ></path>
        <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
        <path d="M10 9H8"></path>
        <path d="M16 13H8"></path>
        <path d="M16 17H8"></path>
      </symbol>
      <symbol id="i-Mic" viewBox="0 0 24 24">
        <path d="M12 19v3"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <rect x="9" y="2" width="6" height="13" rx="3"></rect>
      </symbol>
      <symbol id="i-CodeXml" viewBox="0 0 24 24">
        <path d="m18 16 4-4-4-4"></path>
        <path d="m6 8-4 4 4 4"></path>
        <path d="m14.5 4-5 16"></path>
      </symbol>



      <symbol id="i-Mail" viewBox="0 0 24 24">
        <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path>
        <rect x="2" y="4" width="20" height="16" rx="2"></rect>
      </symbol>
    </svg>

<aside class="review" aria-label="Footer preview"><div class="wrap">
<nav aria-label="Footer options"><a href="footer-credits.html">A · Credits</a><a href="footer-utility.html">B · Utility</a><a href="footer-signature.html">C · Signature</a></nav>
<div class="settings"><label><input type="checkbox" id="other"> <span>Without Contact</span></label>
<button id="language">ไทย</button><button id="theme">Dark</button></div></div></aside>
<main class="wrap"><section id="activity" aria-labelledby="activity-title">
        <div class="stage">
          <header>
            <h2 id="activity-title">
              <svg aria-hidden="true"><use href="#i-Activity" /></svg><span>Recent activity</span>
            </h2>
          </header>
          <ol class="updates" id="feed" aria-live="polite"></ol>
          <div class="archive-card" role="group" aria-label="More activity">
            <div class="prompt-label" aria-hidden="true">
              <svg class="dots" aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="4" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="20" cy="12" r="2" />
              </svg>
              <span>More activity</span>
            </div>
            <div class="destinations">
              <a href="https://petepittawat.dev/blog/"
                ><svg aria-hidden="true"><use href="#i-BookOpen" /></svg><span>Blogs</span></a
              >
              <a href="https://petepittawat.dev/projects/"
                ><svg aria-hidden="true"><use href="#i-Boxes" /></svg><span>Projects</span></a
              >
              <a href="https://petepittawat.dev/publications/"
                ><svg aria-hidden="true"><use href="#i-GraduationCap" /></svg
                ><span>Publications</span></a
              >
              <a href="https://petepittawat.dev/talks/"
                ><svg aria-hidden="true"><use href="#i-Mic" /></svg><span>Talks</span></a
              >
            </div>
          </div>
        </div>
      </section><section id="contact" aria-labelledby="contact-title">
        <div class="stage">
          <header>
            <h2 id="contact-title">
              <svg aria-hidden="true"><use href="#i-Mail" /></svg><span>Get in touch</span>
            </h2>
          </header>
          <nav class="profiles"></nav>
        </div>
      </section></main>`
);
const find = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
let thai = params.get('lang') === 'th';
let dark = params.has('theme')
  ? params.get('theme') === 'dark'
  : matchMedia('(prefers-color-scheme:dark)').matches;
const other = find('#other');
other.checked = params.has('other');

for (const [name, url, path] of profiles) {
  const link = document.createElement('a');
  link.href = url;
  link.title = name;
  link.setAttribute('aria-label', name);
  link.innerHTML =
    '<span class="brand"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    path +
    '"/></svg></span>';
  find('.profiles').append(link);
}

function render() {
  const t = (en, th) => (thai ? th : en);
  document.documentElement.lang = t('en', 'th');
  document.documentElement.className = dark ? 'dark' : 'light';
  find('#theme').textContent = dark ? t('Light', 'สว่าง') : t('Dark', 'มืด');
  find('#language').textContent = t('ไทย', 'EN');
  find('label span').textContent = t('Without Contact', 'ไม่มีส่วนติดต่อ');
  find('#activity-title span').textContent = t('Recent activity', 'กิจกรรมล่าสุด');
  const more = t('More activity', 'กิจกรรมเพิ่มเติม');
  find('.prompt-label span').textContent = more;
  find('.archive-card').setAttribute('aria-label', more);
  document.querySelectorAll('.destinations a').forEach((link, i) => {
    link.textContent = t(
      ['Blogs', 'Projects', 'Publications', 'Talks'],
      ['บล็อก', 'โปรเจกต์', 'งานตีพิมพ์', 'การบรรยาย']
    )[i];
    link.href =
      'https://petepittawat.dev/' +
      t('', 'th/') +
      ['blog', 'projects', 'publications', 'talks'][i] +
      '/';
  });
  renderActivity(find('#activity'), 'essentials', thai, false);
  find('#contact').hidden = other.checked;
  find('.contact-link').hidden = !other.checked;
  find('.contact-link').textContent = find('#contact-title span').textContent = t(
    'Get in touch',
    'ติดต่อผม'
  );
  find('.profiles').setAttribute('aria-label', t('My profiles', 'โปรไฟล์ของผม'));
  find('.ring span').textContent = t('Thai Webring', 'วงแหวนเว็บไทย');
  find('footer nav').setAttribute('aria-label', t('Footer', 'ท้ายหน้า'));
  find('.home')?.setAttribute('aria-label', t('Home', 'หน้าแรก'));
  if (find('.up')) find('.up span').textContent = t('Back to top', 'กลับขึ้นด้านบน');
  const state = new URLSearchParams({
    lang: document.documentElement.lang,
    theme: document.documentElement.className,
  });
  if (other.checked) state.set('other', '1');
  document.querySelectorAll('.review a').forEach((link, i) => {
    link.textContent = t(
      ['A · Credits', 'B · Utility', 'C · Signature'],
      ['A · เครดิต', 'B · เครื่องมือ', 'C · ลายเซ็น']
    )[i];
    link.search = state;
    link.setAttribute('aria-current', String(link.pathname === location.pathname));
  });
}
find('#theme').onclick = () => {
  dark = !dark;
  render();
};
find('#language').onclick = () => {
  thai = !thai;
  render();
};
other.onchange = render;
render();
