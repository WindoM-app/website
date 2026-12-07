import { Link } from 'react-router';
import { docsPage, type DocsDoc } from '../../components/DocsPage';
import { doc as he } from '../he/guide/Layout';

/**
 * The guide page for one feature: arranging widgets on the new tab's grid.
 *
 * Covers Arrange widgets (moving, resizing, the keyboard, the toolbar), pinning
 * sidebar sections and the search box to the grid, and what the sidebar shows
 * afterwards. Templates, which place widgets on the same grid, have their own
 * page. The Hebrew page mirrors this one section for section.
 */
function Body() {
  return (
    <>
      <h2>Overview</h2>
      <p>
        The new tab is a grid that fills the window: 32 columns and 18 rows, or 16 rows when the window is short. Every
        widget has its own cells, so nothing overlaps. Narrow windows, roughly under 1,150 px wide, use a 16-column
        arrangement of their own, kept separately: arranging widgets in a narrow window does not move anything in a wide
        one, and the other way round.
      </p>
      <p>These core widgets are always on the grid:</p>
      <ul>
        <li>Weather</li>
        <li>Quick links</li>
        <li>Spotify controls</li>
        <li>Clock and greeting</li>
        <li>Finance</li>
        <li>Main focus</li>
        <li>Quote</li>
        <li>Spotify player (the corner player)</li>
      </ul>
      <p>
        Whether each one shows is still its own setting. The layout only says where it goes. Arranging widgets moves the
        quick-links dock as a whole; to reorder the links inside it, see <Link to="/guide/links">Quick Links</Link>. You
        can also add sidebar sections, such as Tasks or Calendar, and a search box to the grid, as described below.
      </p>

      <h2>Moving and resizing</h2>
      <ol>
        <li>
          Open Settings → <strong>Templates</strong> and press <strong>Arrange widgets</strong>. Each widget shows as a
          labelled tile.
        </li>
        <li>
          Drag a tile to move it. Drop it on exactly one other widget and the two swap: the other widget keeps its size
          if it fits in the space, otherwise they exchange places and sizes.
        </li>
        <li>Drag a tile's bottom-right corner to resize it, down to that widget's minimum size.</li>
        <li>
          Press <strong>Done</strong> or <kbd>Escape</kbd> when you have finished.
        </li>
      </ol>
      <p>
        A drop that would cover two widgets, or would go off the edge of the grid, is refused and the tile goes back to
        where it was. Move or shrink something first to make room.
      </p>

      <h2>Using the keyboard</h2>
      <ul>
        <li>
          <kbd>Tab</kbd> to a tile.
        </li>
        <li>The arrow keys move it one cell at a time.</li>
        <li>
          <kbd>Shift</kbd> + an arrow key resizes it.
        </li>
        <li>
          <kbd>Delete</kbd> removes a sidebar section from the grid (core widgets cannot be removed).
        </li>
        <li>
          <kbd>Escape</kbd> leaves, like <strong>Done</strong>.
        </li>
      </ul>
      <p>Each move, and each move that is refused, is announced to screen readers.</p>

      <h2>The toolbar</h2>
      <ul>
        <li>
          <strong>Add a widget</strong> - pin a sidebar section or the search box to the grid.
        </li>
        <li>
          <strong>Undo</strong> - step back through your changes, up to 50 steps.
        </li>
        <li>
          <strong>Reset</strong> - put every widget back in its default place. Pinned sidebar sections go back to the
          sidebar.
        </li>
        <li>
          <strong>Done</strong> - leave the arrangement view.
        </li>
      </ul>

      <h2>Saving and sync</h2>
      <p>
        There is no save button. Changes save on their own a moment after each change, and again when you leave. The
        layout syncs like your other settings if you are signed in to a WindoM account (settings sync is an account
        feature). See <Link to="/guide/account">Account</Link>.
      </p>

      <h2>Adding sidebar sections and a search box</h2>
      <p>
        <strong>Add a widget</strong> lists the sidebar sections, which you can pin to the grid, and one widget that
        lives only on the grid:
      </p>
      <ul>
        <li>
          <strong>Tasks</strong>, <strong>Calendar</strong>, <strong>Recently visited</strong>,{' '}
          <strong>Spotify top tracks</strong>, <strong>Gmail</strong> and <strong>GitHub</strong> - these come from the
          sidebar.
        </li>
        <li>
          <strong>Search</strong> - a search box on the new tab, described below.
        </li>
      </ul>
      <p>
        An added widget goes to its usual place if that is free, or else to the first free space. If there is no room
        anywhere, WindoM says so; move or shrink a widget to make space, then add it again.
      </p>
      <p>
        On the grid, a sidebar section is a glass card that scrolls inside its own tile. A section with nothing to show
        draws nothing at all: Gmail before it is connected, for example, or Tasks when it is switched off. The tile is
        still yours, and the card appears once there is something to show.
      </p>
      <p>
        To remove one, press its <strong>×</strong> button, or select it and press <kbd>Delete</kbd>. It goes back to
        the sidebar. Core widgets cannot be removed; to hide one, use its own setting instead (for example, turn off the
        weather or the quote).
      </p>

      <h2>What the sidebar shows</h2>
      <p>
        The sidebar shows only the sections that are not on the grid in the window you are using. If a narrow window has
        no room for a pinned section, that section stays in the sidebar there, while a wide window still shows it on the
        grid.
      </p>
      <p>
        When every section is on the grid and nothing is left, the sidebar says so and links to{' '}
        <strong>Arrange widgets</strong>.
      </p>

      <h2>The search box</h2>
      <p>
        The <strong>Search</strong> widget is off until you add it. Type a web address to open it, or type anything else
        to search with the search engine chosen in the search overlay (Google, Bing, DuckDuckGo or Brave). Either way it
        opens in the same tab. For the overlay itself, with tabs and history, see <Link to="/guide/search">Search</Link>
        .
      </p>

      <h2>Layouts and templates</h2>
      <p>
        A template places widgets on the same grid. Applying one replaces your arrangement and resets the narrow-window
        arrangement to its defaults, so if you like what you have, name it and press <strong>Save current</strong>{' '}
        first. See <Link to="/guide/templates">Layout Templates</Link>.
      </p>

      <h2>Common questions</h2>
      <p>
        <strong>Why did my tile jump back?</strong>
      </p>
      <p>
        The drop would have covered two widgets, or gone off the grid. Drop it on a single widget to swap the two, or
        make room first.
      </p>
      <p>
        <strong>Why does a narrow window look different?</strong>
      </p>
      <p>Narrow windows keep their own 16-column arrangement. Arrange the widgets there too, or leave the defaults.</p>
      <p>
        <strong>I pinned Calendar and the tile is empty.</strong>
      </p>
      <p>
        A section with nothing to show draws nothing. Check that Calendar is connected; see{' '}
        <Link to="/guide/calendar">Google Calendar</Link>.
      </p>
      <p>
        <strong>Can I take the clock off the grid?</strong>
      </p>
      <p>
        No. Core widgets always have a place on the grid. Make the place small, or hide the widget with its own settings
        where it has one.
      </p>

      <h2>Related pages</h2>
      <ul>
        <li>
          <Link to="/guide/templates">Layout Templates</Link> - ready-made layouts, and saving your own
        </li>
        <li>
          <Link to="/guide/todos">Todos</Link>, <Link to="/guide/calendar">Google Calendar</Link>,{' '}
          <Link to="/guide/history">Tab History</Link>, <Link to="/guide/spotify">Spotify</Link> and{' '}
          <Link to="/guide/github">GitHub</Link> - sidebar sections you can pin to the grid
        </li>
        <li>
          <Link to="/guide/search">Search</Link> - the search overlay and its engines
        </li>
        <li>
          <Link to="/guide/tab-sidebar">Tab Sidebar</Link> - the sidebar itself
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
  title: 'Arranging Widgets',
  Body,
};

export const Layout = docsPage('/guide/layout', { en, he });
