<template>
    <div class="tmdb-notice">
        <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener">
            <img
                src="../assets/tmdb.svg"
                alt="TMDB"
                width="56"
                height="24">
        </a>
        <p>
            <small>
                This website uses TMDB and the TMDB APIs but is not endorsed, certified,
                or otherwise approved by TMDB.
                <slot/>
            </small>
        </p>
    </div>
</template>
