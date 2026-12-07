import { Link } from 'react-router';
import { docsPage, type DocsDoc } from '../../components/DocsPage';
import { doc as he } from '../he/guide/Templates';

/**
 * The guide page for one feature: Layout Templates.
 *
 * A template places widgets on the new tab's grid as well as setting which
 * widgets show and how the clock looks, and you can save your own. Moving
 * widgets by hand is on the Arranging Widgets page. The Hebrew page mirrors
 * this one.
 */
function Body() {
  return (
    <>
      <h2>Overview</h2>

      <p>
        Settings → <strong>Templates</strong> has six built-in templates: <strong>Minimal</strong>,{' '}
        <strong>Productivity</strong>, <strong>Inspiration</strong>, <strong>Dashboard</strong>,{' '}
        <strong>Night Owl</strong> and <strong>Deep Focus</strong>. Each one places the widgets on the grid and sets
        which widgets show and how the clock looks. Each card shows a small picture of its layout, so you can see what
        you will get before you apply it.
      </p>
      <p>
        You can also save the current arrangement as a template of your own and come back to it later. To move widgets
        by hand, see <Link to="/guide/layout">Arranging Widgets</Link>.
      </p>

      <h2>What each template sets</h2>
      <ul>
        <li>
          <strong>Minimal</strong> - a large centred clock in the default style at size 140, no date. Weather, quick
          links, focus prompt and quotes are all hidden.
        </li>
        <li>
          <strong>Productivity</strong> - the clock in the top-left corner, default style at size 120, with the date
          shown. Quick links and the focus prompt are up front, the search box and Tasks are pinned to the grid, and
          Finance sits on the right. Weather is shown; quotes are hidden.
        </li>
        <li>
          <strong>Inspiration</strong> - a glass-style clock at the top, size 110, no date, with the daily quote large
          in the middle (set to the built-in list). Weather is shown; quick links and the focus prompt are hidden.
        </li>
        <li>
          <strong>Dashboard</strong> - everything on. Default clock at size 100 with the date shown, Finance on the
          left, Tasks and Calendar pinned on the right, and the corner Spotify player on the right.
        </li>
        <li>
          <strong>Night Owl</strong> - a large outline-style clock at size 130 in purple (<code>#a78bfa</code>), no
          date, with the focus prompt below it. Weather, quick links and quotes are hidden.
        </li>
        <li>
          <strong>Deep Focus</strong> - a small default clock at the top, size 90, no date, and a large focus prompt in
          the middle. Everything else is hidden.
        </li>
      </ul>

      <h2>What a template leaves alone</h2>
      <p>
        A template does not change your 12h or 24h time format, your quick-link list, your weather unit or city, your
        background, your Finance watchlist, or any connected account. A template that hides the weather widget or quick
        links only hides them; the city and the links are still saved and come back when you show those widgets again.
      </p>
      <p>
        Pinning a sidebar section does not connect anything either. If <strong>Dashboard</strong> pins Calendar before
        you have connected it, the tile simply draws nothing until there is something to show.
      </p>

      <h2>Applying a template</h2>
      <ol>
        <li>
          Open Settings → <strong>Templates</strong> and choose a card.
        </li>
        <li>
          Click <strong>Apply</strong>. A confirmation asks whether to apply the template.
        </li>
        <li>
          Confirm. The widgets move and the settings change straight away. Your links, keys and accounts stay as they
          are.
        </li>
      </ol>
      <p>
        Applying a template also resets the arrangement used in narrow windows to its defaults. The card of the template
        in use is marked <strong>in use</strong>; once you arrange widgets by hand afterwards, the mark goes, because
        the layout is no longer the template's.
      </p>

      <h2>Your templates</h2>
      <p>
        To keep an arrangement you like, type a name for it and press <strong>Save current</strong>. A saved template
        keeps:
      </p>
      <ul>
        <li>where the widgets are (the wide layout only; narrow windows use the defaults)</li>
        <li>which sidebar sections are pinned to the grid</li>
        <li>which widgets show: weather, quick links, focus, quotes and the greeting</li>
        <li>the clock's style, weight, size, date and colour</li>
      </ul>
      <p>
        Each one you save can be applied later with <strong>Apply</strong>, or removed with <strong>Delete</strong>. You
        can keep up to 8, which is what fits in Chrome's synced storage; when you reach the limit a message says so, and
        you delete one to make room. They sync with the rest of your settings.
      </p>
      <p>
        Before you try a different template, save the arrangement you have. That is the way back: apply your saved
        template to return to it.
      </p>

      <h2>Customising after you apply</h2>
      <p>
        A template is a starting point, not a locked mode. After applying one, every individual setting stays editable:
        change the clock style or size in the clock settings, switch weather, quick links, the focus prompt or the daily
        quote on or off, and move or resize any widget with <Link to="/guide/layout">Arrange widgets</Link>. Your edits
        stay until you apply another template.
      </p>

      <h2>Choosing a template</h2>
      <ul>
        <li>
          Want a calm tab with just the time? <strong>Minimal</strong>.
        </li>
        <li>
          Use the new tab to start work? <strong>Productivity</strong> keeps the date, links, focus prompt, a search box
          and your tasks in view.
        </li>
        <li>
          Want a little variety each day? <strong>Inspiration</strong> puts the daily quote in the middle.
        </li>
        <li>
          Want everything at a glance? <strong>Dashboard</strong> turns everything on and pins Tasks and Calendar.
        </li>
        <li>
          Working at night or in a dark room? <strong>Night Owl</strong> pairs a purple outline clock with only the
          focus prompt.
        </li>
        <li>
          Need to concentrate on a single task? <strong>Deep Focus</strong> leaves just your intention for the day. See{' '}
          <Link to="/guide/focus">Focus</Link>.
        </li>
      </ul>

      <h2>Common questions</h2>
      <p>
        <strong>Will a template delete my quick links?</strong>
      </p>
      <p>No. It can hide the quick links, but the list itself is not changed.</p>
      <p>
        <strong>Does a template connect Calendar, Spotify or GitHub?</strong>
      </p>
      <p>
        No. Templates do not touch connected accounts or the Finance watchlist. <strong>Productivity</strong> and{' '}
        <strong>Dashboard</strong> pin sidebar sections to the grid, but a section you have not set up draws nothing.
      </p>
      <p>
        <strong>Can I save a layout for narrow windows?</strong>
      </p>
      <p>
        No. A saved template keeps the wide layout only, and applying any template puts narrow windows back to the
        defaults.
      </p>
      <p>
        <strong>Does a template sync to my other browsers?</strong>
      </p>
      <p>
        The values it sets are ordinary settings, and your saved templates sync with them, if you are signed in to a
        WindoM account (settings sync is an account feature). See <Link to="/guide/account">Account</Link>.
      </p>

      <h2>Related pages</h2>
      <ul>
        <li>
          <Link to="/guide/layout">Arranging Widgets</Link> - move, resize and pin widgets by hand
        </li>
        <li>
          <Link to="/guide/clock">Clock</Link> - style, size, weight and date format
        </li>
        <li>
          <Link to="/guide/weather">Weather</Link>, <Link to="/guide/links">Quick Links</Link>,{' '}
          <Link to="/guide/quotes">Quotes</Link> and <Link to="/guide/focus">Focus</Link> - the widgets templates switch
        </li>
        <li>
          <Link to="/support">Support</Link>
        </li>
      </ul>
      <p>
        Back to the <Link to="/guide">User Guide</Link>
      </p>
    </>
  );
}

const en: DocsDoc = {
  eyebrow: 'User Guide',
  title: 'Layout Templates',
  Body,
};

export const Templates = docsPage('/guide/templates', { en, he });
