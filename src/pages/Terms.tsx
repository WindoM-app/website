import { docsPage, type DocsDoc } from '../components/DocsPage';
import { doc as he } from './he/Terms';
import { Link } from 'react-router';
import { CONTACT_EMAIL } from '../lib/site';

/**
 * Terms governing the hosted service and the published extension.
 *
 * The wording is legally meaningful. The 2026-11-09 revision was drafted from the
 * code and still needs a lawyer's review; keep the Hebrew twin in step with it.
 */
function Body() {
  return (
    <>
      <div className="callout">
        <strong>Plain-English summary:</strong> WindoM is a free, open-source new tab extension. Use it for lawful
        personal productivity purposes, don't abuse it or try to break things, and understand that it comes without
        warranty. The full legal terms follow below.
      </div>
      <h2>1. Acceptance of terms</h2>
      <p>
        By installing or using the WindoM Chrome extension ("WindoM", "the extension", "the service"), you agree to be
        bound by these Terms of Use ("Terms"). If you do not agree, do not install or use WindoM.
      </p>
      <p>
        These Terms apply to all users of the extension, including users who create an account and those who use the
        extension without one.
      </p>
      <h2>2. What WindoM provides</h2>
      <p>WindoM replaces the Chrome new tab page with a customizable productivity dashboard. It provides:</p>
      <ul>
        <li>A clock, weather display, and daily quote</li>
        <li>To-do list and quick-link dock</li>
        <li>Customizable background images (Unsplash or your own uploads)</li>
        <li>Focus timer with animated overlay</li>
        <li>Tab history sidebar and search</li>
        <li>
          Optional account features: settings sync across devices, Google Calendar integration, and Spotify now-playing
          display
        </li>
        <li>Finance widget with stock and cryptocurrency price tracking</li>
        <li>GitHub widget showing unread notifications, review requests and assigned issues</li>
      </ul>
      <p>
        Features are provided as-is and may change, be removed, or be replaced at any time. We will do our best to
        communicate significant changes.
      </p>
      <h2>3. Account registration</h2>
      <p>Creating an account is optional. If you choose to register:</p>
      <ul>
        <li>You must provide a valid email address and a password you control</li>
        <li>
          You are responsible for maintaining the security of your password and for all activity that occurs under your
          account
        </li>
        <li>You must not share your account credentials with others</li>
        <li>
          You must notify us immediately at <a href="mailto:yehudabriskman@windom.app">yehudabriskman@windom.app</a> if
          you suspect unauthorized access
        </li>
        <li>
          You must be at least 13 years old to create an account, and if you are under 18 you confirm that a parent or
          guardian has allowed you to use WindoM
        </li>
      </ul>
      <p>We reserve the right to suspend or terminate accounts that violate these Terms.</p>
      <h2>4. Third-party integrations</h2>
      <p>
        WindoM can optionally connect to third-party services. By enabling an integration you agree to that service's
        own terms and privacy policy in addition to these Terms:
      </p>
      <ul>
        <li>
          <strong>Google:</strong> Connecting your Google account is governed by{' '}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener">
            Google's Terms of Service
          </a>{' '}
          and{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">
            Privacy Policy
          </a>
          . WindoM requests read-only access to your Calendar events, and nothing else. You can revoke access at any
          time via your{' '}
          <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener">
            Google account permissions
          </a>{' '}
          or from WindoM's settings. WindoM's use and transfer to any other app of information received from Google APIs
          will adhere to the{' '}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener">
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </li>
        <li>
          <strong>Spotify:</strong> The Spotify integration uses a Bring Your Own App (BYOA) model - you register a free
          Spotify Developer app and provide its Client ID. You can also sign in on your device without a WindoM account,
          play inside WindoM with Spotify Premium, and browse ready-made playlists; playlists, names and covers belong
          to Spotify and their creators. Use of Spotify's API is governed by{' '}
          <a href="https://www.spotify.com/legal/end-user-agreement/" target="_blank" rel="noopener">
            Spotify's Terms of Service
          </a>{' '}
          and{' '}
          <a href="https://developer.spotify.com/terms" target="_blank" rel="noopener">
            Spotify Developer Terms
          </a>{' '}
          and{' '}
          <a href="https://developer.spotify.com/policy" target="_blank" rel="noopener">
            Spotify Developer Policy
          </a>
          , which also bind the Spotify app you register. You must not use WindoM to copy, record or redistribute
          Spotify content, or to train a machine-learning model on it. In addition, for anything that comes from
          Spotify:
          <ul>
            <li>
              Spotify makes no warranty or representation to you, and disclaims all implied warranties, including
              merchantability, fitness for a particular purpose and non-infringement
            </li>
            <li>You must not modify Spotify content or create derivative works from it</li>
            <li>
              You must not decompile, reverse-engineer or disassemble the Spotify platform, service or content, except
              where the law gives you that right regardless
            </li>
            <li>
              WindoM's developer is responsible for WindoM; to the extent the law allows, Spotify and other third
              parties have no liability for it
            </li>
            <li>
              Spotify is a third-party beneficiary of these Terms as they concern its content, and may enforce them
              directly
            </li>
          </ul>
        </li>
        <li>
          <strong>GitHub:</strong> The GitHub widget uses a classic personal access token that you create yourself, with
          the <code>notifications</code> and <code>repo</code> scopes. Use of GitHub's API is governed by{' '}
          <a
            href="https://docs.github.com/site-policy/github-terms/github-terms-of-service"
            target="_blank"
            rel="noopener"
          >
            GitHub's Terms of Service
          </a>{' '}
          and{' '}
          <a
            href="https://docs.github.com/site-policy/acceptable-use-policies/github-acceptable-use-policies"
            target="_blank"
            rel="noopener"
          >
            Acceptable Use Policies
          </a>
          . You are responsible for the token you issue and can revoke it at any time from your{' '}
          <a href="https://github.com/settings/tokens" target="_blank" rel="noopener">
            GitHub token settings
          </a>
          .
        </li>
        <li>
          <strong>Unsplash:</strong> Background images are served under the{' '}
          <a href="https://unsplash.com/license" target="_blank" rel="noopener">
            Unsplash License
          </a>
          . WindoM shows the photographer's name and a link to Unsplash with each photo, and you supply your own
          Unsplash access key, so your use of the Unsplash API is under your own agreement with Unsplash and its{' '}
          <a
            href="https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines"
            target="_blank"
            rel="noopener"
          >
            API Guidelines
          </a>
          . Do not remove the credit, and do not use the images to build a competing photo service.
        </li>
        <li>
          <strong>Yahoo Finance / CoinGecko:</strong> Financial data is provided for informational purposes only. It is
          not financial advice. These services are subject to their own terms and availability.
        </li>
      </ul>
      <p>
        <strong>Attribution.</strong> Weather data by{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener">
          Open-Meteo.com
        </a>{' '}
        (licensed{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">
          CC BY 4.0
        </a>
        ). Place names from reverse geocoding are &copy; OpenStreetMap contributors (
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
          ODbL
        </a>
        ). Cryptocurrency prices are provided by the CoinGecko API.
      </p>
      <p>WindoM is not responsible for the availability, accuracy, or terms of any third-party service.</p>
      <h2>5. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use WindoM for any unlawful purpose or in violation of any applicable laws or regulations</li>
        <li>
          Attempt to reverse-engineer, decompile, or tamper with the extension in ways that violate the MIT License
          terms
        </li>
        <li>Attempt to gain unauthorized access to our servers, databases, or other users' accounts</li>
        <li>
          Submit content (background images, todo text, links) that is unlawful, harmful, threatening, abusive, or
          infringes on intellectual property rights
        </li>
        <li>
          Abuse the WindoM backend API - including making automated requests at rates that would degrade service for
          other users
        </li>
        <li>
          Use WindoM to circumvent, exploit, or probe the security of connected third-party services (Google, Spotify,
          GitHub) beyond normal usage
        </li>
        <li>Publish content in the community gallery that breaks the rules in section 6</li>
      </ul>
      <h2>6. User content</h2>
      <p>
        You may upload background images and enter text content (todos, link names, display name) into WindoM. You
        retain full ownership of any content you provide. By uploading or entering content, you confirm that:
      </p>
      <ul>
        <li>You have the right to use and store that content</li>
        <li>The content does not violate any applicable law or third-party rights</li>
      </ul>
      <p>
        Background images you upload are stored exclusively in your own browser's local storage (
        <code>chrome.storage.local</code>) and are never transmitted to our servers.
      </p>
      <h3>Community templates</h3>
      <p>
        If you have an account with a verified email address, you may publish a template, a saved layout of your
        dashboard, to the public community gallery. A published template is visible to anyone, together with your
        display name (or &ldquo;Anonymous&rdquo;), and other users can apply it in their own WindoM. The{' '}
        <Link to="/privacy">Privacy Policy</Link> lists exactly what becomes public.
      </p>
      <p>
        <strong>Ownership and licence.</strong> You keep ownership of your template. By publishing it, you give WindoM a
        non-exclusive, worldwide, royalty-free licence to store and display it (its name, description, tags, layout and
        your display name as author) and to let other users apply it in WindoM. The licence is for running the gallery
        and for nothing else. It ends when you delete the template or your account, except for copies other users have
        already applied to their own dashboards. By publishing you confirm that you made the template or have the right
        to publish it.
      </p>
      <p>
        <strong>Prohibited content.</strong> Do not publish a name, description, tag or display name that is unlawful,
        hateful, harassing, threatening, sexually explicit or deceptive; that infringes someone&apos;s rights, including
        copyright and trademarks; that impersonates a person or organization; that contains someone else&apos;s personal
        data; that contains a link intended to harm or mislead; or that is spam or advertising. Do not use likes or
        reports to manipulate the gallery, for example by liking your own templates from several accounts or by filing
        false reports. Publishing is limited to 5 templates in any 24 hours and 20 templates at a time.
      </p>
      <p>
        <strong>Reports, moderation and takedown.</strong> Any signed-in user with a verified email address can report a
        template. When five different accounts have reported one, it is hidden from the public lists until it has been
        reviewed. We may also hide or remove any template at our discretion, including because it breaks these Terms,
        and we may do so without notice. We do not promise to review every template or every report. You still see your
        hidden or removed templates in your own list, and a hidden template cannot be edited. You can delete your own
        templates at any time. For a copyright complaint, see section 12; for anything else about a template, email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
      <h3>Creator profiles and collections</h3>
      <p>
        You may choose a handle, write a bio, turn on a public creator profile and group templates into collections. The
        same rules apply to a handle, bio, collection name and description as to a template: nothing on the prohibited
        list above. In particular, do not take a handle that impersonates someone or squat names; we may refuse reserved
        names, and may remove or reassign a handle that breaks these Terms. You keep ownership of what you write and
        give WindoM the same licence as for a template, only to show it, until you delete it or your account. A creator
        profile is public only if you turn it on; a collection is public unless you make it private. An account may keep
        20 collections of up to 50 templates each. A public collection reported by five different accounts is hidden
        until reviewed, and we may hide or remove any collection or profile content as we may a template.
      </p>
      <h2>7. Open-source license</h2>
      <p>
        WindoM is open-source software released under the <strong>MIT License</strong>. The source code is available at{' '}
        <a href="https://github.com/WindoM-app/windom" target="_blank" rel="noopener">
          github.com/WindoM-app/windom
        </a>
        . The MIT License grants you broad rights to use, copy, modify, and distribute the software, subject to the
        conditions stated in the license.
      </p>
      <p>
        These Terms of Use govern your use of the hosted service (the WindoM backend API at{' '}
        <code>windom-api.fly.dev</code> and the published Chrome extension). The MIT License governs use of the source
        code.
      </p>
      <h2>8. Service availability</h2>
      <p>
        WindoM is provided free of charge. We make no guarantee of uptime, availability, or data persistence for the
        optional backend features (account sync, Google/Spotify integrations). The extension's core features (clock,
        weather, todos, background images) function entirely locally and are not affected by backend availability.
      </p>
      <p>
        We reserve the right to modify, suspend, or shut down the backend service at any time, with reasonable notice
        where possible.
      </p>
      <h2>9. Disclaimer of warranties</h2>
      <p>
        WindoM is provided <strong>"as is"</strong> and <strong>"as available"</strong> without warranty of any kind,
        express or implied. To the fullest extent permitted by applicable law, we disclaim all warranties including, but
        not limited to:
      </p>
      <ul>
        <li>Fitness for a particular purpose</li>
        <li>Merchantability</li>
        <li>Non-infringement</li>
        <li>Accuracy or completeness of any data (including financial data, weather data, or calendar data)</li>
        <li>Uninterrupted or error-free operation</li>
      </ul>
      <p>
        Financial data displayed in the Finance widget (stock prices, cryptocurrency prices) is for informational
        purposes only and should not be relied upon for investment decisions.
      </p>
      <h2>10. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by applicable law, Yehuda Briskman and the WindoM project shall not be liable
        for any indirect, incidental, special, consequential, or punitive damages - including loss of data, loss of
        profits, or loss of business - arising from your use of or inability to use WindoM, even if advised of the
        possibility of such damages.
      </p>
      <p>
        Our total liability for any claim arising out of or relating to these Terms or WindoM shall not exceed the
        amount you have paid us in the twelve months preceding the claim. Since WindoM is free, this means our total
        liability is zero.
      </p>
      <p>
        Nothing in these Terms excludes or limits a liability, or a right of yours, that cannot be excluded or limited
        under the law that applies to you, including liability for intent or gross negligence and any mandatory consumer
        protection right.
      </p>
      <p>
        The MIT License of the source code (section 7) likewise provides that the software is provided &ldquo;as
        is&rdquo;, without warranty of any kind, and that the authors are not liable for any claim, damages or other
        liability arising from it. If you run your own copy of WindoM, including your own backend, you are the operator
        of that copy and are responsible for it, including any personal data it holds.
      </p>
      <h2>11. Trademarks and non-affiliation</h2>
      <p>
        Google, Google Calendar, Chrome and Chrome Web Store are trademarks of Google LLC. GitHub is a trademark of
        GitHub, Inc. Spotify is a trademark of Spotify AB. Unsplash is a trademark of Unsplash Inc. Yahoo, CoinGecko,
        Open-Meteo, OpenStreetMap and DuckDuckGo belong to their respective owners. They are used in WindoM and on this
        site only to identify the services the extension connects to. WindoM is an independent project made by one
        individual. It is not affiliated with, sponsored by, or endorsed by any of those companies. The MIT License
        covers the code; it does not let you present a fork as the official WindoM extension.
      </p>
      <h2>12. Copyright and content complaints</h2>
      <p>
        The only public user content WindoM hosts is what section 6 describes: community templates, creator profiles and
        collections. Background images and todos stay in your own browser, and the settings you sync are private to your
        account. The photos shown come from Unsplash, which is responsible for them. If you believe something shown by
        WindoM, or code in its repository, infringes your copyright, email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the subject &ldquo;Copyright&rdquo;, identify the
        work and where it appears (for a community template, its address in the gallery), and we will look at it
        promptly. Open-source dependencies and their licences are listed in the{' '}
        <a href="https://github.com/WindoM-app/windom/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener">
          third-party notices
        </a>
        .
      </p>
      <h2>13. Privacy</h2>
      <p>
        Your use of WindoM is also governed by our <Link to="/privacy">Privacy Policy</Link>, which explains what data
        we collect, how we use it, and your rights regarding that data. By using WindoM, you agree to the Privacy
        Policy.
      </p>
      <h2>14. Termination</h2>
      <p>
        You may stop using WindoM at any time by uninstalling the extension. If you have an account, you can permanently
        delete it and all associated data from <strong>Settings → Account → Delete account</strong>.
      </p>
      <p>
        We may suspend or terminate your access to the backend service if you violate these Terms, without prior notice
        in cases of serious violations. Termination does not affect any locally stored data - that remains in your
        browser until you uninstall the extension or clear your browser data.
      </p>
      <h2>15. Changes to these terms</h2>
      <p>
        We may update these Terms from time to time. When we do, we will update the "Last updated" date at the top of
        this page. For material changes, we will make reasonable efforts to notify users (for example, via a notice in
        the extension). Continued use of WindoM after changes take effect constitutes acceptance of the updated Terms.
      </p>
      <h2>16. General</h2>
      <p>
        If a part of these Terms is found unenforceable, the rest stays in force. Our not enforcing a provision at a
        given time does not waive it. These Terms and the Privacy Policy are the whole agreement between you and us
        about WindoM. The English version governs; the Hebrew version is a translation for convenience.
      </p>
      <h2>17. Governing law</h2>
      <p>
        These Terms are governed by the laws of the State of Israel, without regard to its conflict-of-law provisions.
        Any disputes arising from these Terms or your use of WindoM shall be subject to the exclusive jurisdiction of
        the competent courts of Israel.
      </p>
      <h2>18. Contact</h2>
      <p>
        If you have questions about these Terms, please contact us at
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </>
  );
}

const en: DocsDoc = {
  eyebrow: 'Legal',
  title: 'Terms of Use',
  subtitle: 'Last updated: December 7, 2026',
  Body,
};

export const Terms = docsPage('/terms', { en, he });
