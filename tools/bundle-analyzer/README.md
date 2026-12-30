# bundle-analyzer

This library was generated with [Nx](https://nx.dev).

## Usage

Add the plugin to `nx.json`:

```json
{ "plugins": ["@awesome-tools/bundle-analyzer"] }
```

It adds an `analyze` target to every Vite project (Next.js projects are skipped):

```sh
bun nx analyze <project>
```

The target builds the project with `rollup-plugin-bundle-stats` added to its Vite
config, then serves the HTML report until you stop it. The analysis build is
written to `node_modules/.cache/bundle-analyzer`, so `dist` is left untouched.

A `package.json` script named `analyze` in a project overrides this target.

## Building

Run `nx build bundle-analyzer` to build the library.
