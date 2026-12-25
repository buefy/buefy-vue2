<template>
    <article class="content">
        <p><small>Last updated: <time datetime="2026-12-24">December 24, 2026</time></small></p>

        <p>
            This policy covers <strong>v2.buefy.org</strong>, the documentation of Buefy for Vue 2.
            It does not cover the documentation of Buefy for Vue 3 on buefy.org, or the websites we link to.
        </p>

        <h2>In short</h2>
        <ul>
            <li>There are no accounts, newsletters, payments or ads on this site.</li>
            <li>The site's own code sets no cookies and does not track you.</li>
            <li>Cloudflare measures page visits and loading speed, without cookies.</li>
            <li>We do not sell your personal information or share it for advertising.</li>
            <li>Some pages load demo content from other companies, which then receive your IP address.</li>
        </ul>

        <h2>Visiting the site</h2>
        <p>
            To deliver the pages and protect them from abuse, our providers receive the technical data
            that every browser sends: your IP address, browser type, the page you asked for and the time.
            Where the law requires a legal basis for this, it is our legitimate interest in running a
            working and secure website.
        </p>
        <ul>
            <li>
                <strong>Netlify</strong> hosts the site
                (<a href="https://www.netlify.com/privacy/" target="_blank" rel="noopener">Netlify's privacy statement</a>).
            </li>
            <li>
                <strong>Cloudflare</strong> delivers and protects it
                (<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare's privacy policy</a>).
            </li>
        </ul>
        <p>
            These companies work internationally, so your data may be processed outside your country.
            They decide how long they keep their technical logs.
        </p>

        <h2>Analytics</h2>
        <p>
            We use <a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener">Cloudflare Web Analytics</a>
            to see which pages are visited and how fast they load. Cloudflare adds a small script to every page.
            It reports the address of the page and of the page you came from, loading times and basic browser details.
            Cloudflare also shows us the countries, device types, browsers and operating systems of visitors.
        </p>
        <p>
            Cloudflare states that this script stores nothing in your browser and that it does not keep your IP address
            (<a href="https://developers.cloudflare.com/speed/observatory/rum-beacon/" target="_blank" rel="noopener">what the script collects</a>).
            A content blocker can stop it, and the site works without it.
        </p>

        <h2>Examples that load content from others</h2>
        <p>
            Your browser connects directly to these services when you open the pages below.
            They receive your IP address, browser type and usually the address of this website.
        </p>
        <ul>
            <li>
                <strong>Lorem Picsum</strong> provides photos for the
                <router-link to="/documentation/carousel">Carousel</router-link> and
                <router-link to="/documentation/image">Image</router-link> examples.
            </li>
            <li>
                <strong>unpkg</strong> and <strong>Iconscout</strong> provide two icon fonts for the
                <router-link to="/documentation/icon">Icon</router-link> examples.
            </li>
        </ul>
        <p>
            Some Table and Autocomplete examples load sample data from buefy.org, our site for Buefy for Vue 3.
            What you type in them is not sent anywhere.
        </p>
        <p>
            Everything you enter in an example, including files, passwords and dates, stays in your browser.
            Please use made-up data anyway.
        </p>

        <h2>Links and buttons</h2>
        <p>
            Links to GitHub, Discord, X and other websites send nothing until you follow them.
            The StackBlitz button opens a new tab and sends the code of the example to StackBlitz.
            From then on, the privacy policy of that website applies.
        </p>
        <p>
            Our developer survey runs on Microsoft Forms, on Microsoft's website. Microsoft processes your visit
            and the answers you submit there, and we read those answers.
        </p>

        <h2>Cookies and browser storage</h2>
        <p>The site's own code sets no cookies. It saves two things in your browser's local storage:</p>
        <ul>
            <li>
                <code>buefy-vue2-customizer</code>: your theme, if you change colors or sizes in the theme customizer.
                The customizer's <em>Reset</em> button deletes it.
            </li>
            <li>
                <code>buefy:announcement:…:dismissed</code>: that you closed an announcement, so that it stays closed.
                It contains no information about you.
            </li>
        </ul>
        <p>
            Both are still there on your next visit and are never sent to us. Clearing the data of this site in your
            browser deletes them.
        </p>
        <p>
            Earlier versions of this site used Google Analytics. If you visited before, your browser may
            still hold its cookies <code>_ga</code> and <code>_gid</code> for buefy.org.
            This site no longer uses them. You can delete them in your browser's settings.
        </p>
        <p>
            Because this site does not track, sell or share your data for advertising, it works the same
            with or without a Do Not Track or Global Privacy Control signal.
        </p>

        <h2>Your rights and how to contact us</h2>
        <p>
            Depending on where you live, you may have the right to access, correct or delete your personal data, to object
            to its use, and to complain to your data protection authority. We keep no database of visitors,
            so we usually cannot tell which technical data belongs to you.
        </p>
        <p>
            This site is operated by the
            <a href="https://opencollective.com/buefy" target="_blank" rel="noopener">Buefy Developers Collective</a>.
            For privacy requests, email <a href="mailto:wes+buefy@wesdevpro.com">wes+buefy@wesdevpro.com</a>.
        </p>

        <h2>Changes</h2>
        <p>
            When the site changes how it handles data, we update this page and its date. Earlier versions are in the
            <a href="https://github.com/buefy/buefy-vue2/commits/main/docs/pages/Privacy.vue" target="_blank" rel="noopener">history of this page on GitHub</a>.
        </p>
    </article>
</template>
