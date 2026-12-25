# Verseghy Frontend

## Status

Project Frontend: [![BrowserStack Status](https://automate.browserstack.com/badge.svg?badge_key=UUd3SW5kUFpEbW9ya1NRZGRwRm1aL3p2L1UxSHdMN3RmUUkwRkZYdzU1cz0tLWxNVk9jVHdSbUdTQ0dPZEFJeW5hU0E9PQ==--d6ba13a5cfc0832253f3bf00402fda1b38f98c66)](https://automate.browserstack.com/public-build/UUd3SW5kUFpEbW9ya1NRZGRwRm1aL3p2L1UxSHdMN3RmUUkwRkZYdzU1cz0tLWxNVk9jVHdSbUdTQ0dPZEFJeW5hU0E9PQ==--d6ba13a5cfc0832253f3bf00402fda1b38f98c66)

Project Math Competition: [![BrowserStack Status](https://automate.browserstack.com/badge.svg?badge_key=N3hiT08xL2xzUW5KYmxyaXp5SFlZSVpOYnVEQi9FUjJKTHRDOEk0bHZtQT0tLTVPdWJsUzIwSjJFd1prRWxydFI2ZFE9PQ==--b0235580637c9ad5227650e8bcf944ae74256f43)](https://automate.browserstack.com/public-build/N3hiT08xL2xzUW5KYmxyaXp5SFlZSVpOYnVEQi9FUjJKTHRDOEk0bHZtQT0tLTVPdWJsUzIwSjJFd1prRWxydFI2ZFE9PQ==--b0235580637c9ad5227650e8bcf944ae74256f43)

Browser testing is provided by <a href="https://www.browserstack.com"><img width="200px" src="https://beta.verseghy-gimnazium.net/assets/svg/Browserstack-logo.svg" alt=""/></a>

## Generate a new application

Run `ng generate app myapp` to generate an application. When using Nx, you can create multiple applications and libraries in the same CLI workspace. Read more [here](http://nrwl.io/nx).

## Development server

Run `ng serve --project=myapp` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Address of the REST API

The posts, the search and the archive come from the REST API at `apiURL` in `apps/frontend/src/environments/`. The environment variable `API_URL` of the server (`node dist/frontend/server/main.js`) replaces it, for the server rendering and for the browser, so that the same image can serve another environment: `API_URL=https://example.org/api/v1`. The server does not start with a value that is not an absolute http or https address. `ng serve` does not read the variable; change `apiURL` in `environment.ts` there.

## Code scaffolding

Run `ng generate component component-name --project=myapp` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build --project=myapp` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).
Before running the tests make sure you are serving the app via `ng serve`.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI README](https://github.com/angular/angular-cli/blob/master/README.md).
