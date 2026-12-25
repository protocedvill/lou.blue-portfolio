# Portfolio

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.1.5.

## Development

```bash
npm start          # dev server with live reload, http://localhost:4200/
npm run build:dev  # unoptimised build with source maps, in dist/portfolio-dev
```

Development builds use `src/environments/environment.development.ts` and mark every page `noindex`.

## Production

```bash
npm run build                 # optimised build, in dist/portfolio
npm run preview               # production build served at http://localhost:4000/
npm run deploy -- --dry-run   # build, check, and list what would change on the live site
npm run deploy                # build, check, and publish to /var/webbuild
npm run deploy -- --rollback  # put back the version the last deploy replaced
```

Only `npm run deploy` touches the live site.

### Apache

Apache serves the prerendered files from `/var/webbuild/browser`. The `*:443` virtual host in `/etc/httpd/conf.d/lou.blue-le-ssl.conf` includes:

```apache
# The site's own 404 page
ErrorDocument 404 /404/index.html
# One hostname, and one address for the home page
RewriteCond %{HTTP_HOST} ^www\.lou\.blue$ [NC]
RewriteRule ^ https://lou.blue%{REQUEST_URI} [L,NE,R=301]
RewriteRule ^/home/?$ https://lou.blue/ [L,R=301]
```

The `*:80` virtual host in `lou.blue.conf` redirects everything to `https://lou.blue`.

`www.lou.blue` has no DNS record and isn't on the certificate, so the `www` redirects only take effect once both are added.

### Adding a page

Give its route a `title` and `description` in `src/app/app.routes.ts`, add it to `src/app/app.routes.server.ts` and `src/server.ts`, and list it in `public/sitemap.xml`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
