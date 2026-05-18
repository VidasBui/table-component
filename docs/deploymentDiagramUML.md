# Deployment Diagram — react-table-lib

This diagram shows how `react-table-lib` is built, published, and consumed by a host application.

```plantuml
@startuml deploymentDiagram

skinparam node {
  BackgroundColor #F8F9FA
  BorderColor #495057
  FontStyle bold
}

skinparam artifact {
  BackgroundColor #E9ECEF
  BorderColor #6C757D
}

skinparam component {
  BackgroundColor #D0EBFF
  BorderColor #1971C2
}

skinparam cloud {
  BackgroundColor #FFF3BF
  BorderColor #E67700
}

' ─────────────────────────────────────────────────────────
' BUILD ENVIRONMENT
' ─────────────────────────────────────────────────────────
node "Developer Workstation" <<build environment>> {

  component "Source (TypeScript / TSX)" as src {
    [src/components/Table]
    [src/components/Pagination]
    [src/hooks/useSorting]
    [src/hooks/usePagination]
    [src/utils/createColumns]
    [src/utils/sortData]
    [src/styles/index.css]
  }

  component "Vite + Rollup Bundler" as bundler

  artifact "dist/index.js\n(ESM bundle)" as esm
  artifact "dist/index.cjs\n(CommonJS bundle)" as cjs
  artifact "dist/index.d.ts\n(Type declarations)" as dts
  artifact "dist/index.css\n(Compiled styles)" as css

  src --> bundler : npm run build
  bundler --> esm
  bundler --> cjs
  bundler --> dts
  bundler --> css
}

' ─────────────────────────────────────────────────────────
' REGISTRY
' ─────────────────────────────────────────────────────────
cloud "npm Registry\n(registry.npmjs.org)" as npm {
  artifact "react-table-lib@0.1.0\n(tarball)" as tarball
}

esm  --> tarball : npm publish
cjs  --> tarball : npm publish
dts  --> tarball : npm publish
css  --> tarball : npm publish

' ─────────────────────────────────────────────────────────
' HOST APPLICATION (build time)
' ─────────────────────────────────────────────────────────
node "Host Application — Build Environment" <<CI / developer machine>> {

  component "Package Manager\n(npm / yarn / pnpm)" as pm
  component "Host Bundler\n(Vite / webpack 5 / Rollup)" as hostBundler

  artifact "node_modules/\nreact-table-lib" as localPkg

  tarball --> pm        : npm install react-table-lib
  pm      --> localPkg  : extracted package

  component "Host Source\n(TSX / TS)" as hostSrc {
    [import { Table, Pagination }]
    [import 'react-table-lib/style']
    [import { useSorting, usePagination }]
  }

  localPkg  --> hostSrc     : resolved imports
  hostSrc   --> hostBundler : tree-shake + bundle

  artifact "Host Bundle\n(JS + CSS)" as hostBundle
  hostBundler --> hostBundle
}

' ─────────────────────────────────────────────────────────
' CDN / STATIC HOST
' ─────────────────────────────────────────────────────────
node "CDN / Static Host\n(Vercel / S3 / Nginx)" <<hosting>> as cdn {
  artifact "app.js\n(tree-shaken bundle)" as appJs
  artifact "app.css\n(library CSS merged)" as appCss
  artifact "index.html" as htmlDoc
}

hostBundle --> appJs   : emit JS
hostBundle --> appCss  : emit CSS
hostBundle --> htmlDoc : emit HTML

' ─────────────────────────────────────────────────────────
' RUNTIME ENVIRONMENT
' ─────────────────────────────────────────────────────────
node "End-User Browser" <<runtime>> {

  component "HTML Parser\n(loads index.html)" as htmlParser
  component "CSS Engine\n(CSS custom properties\nlight / dark theme)" as cssEngine
  component "JavaScript Runtime\n(ES2020+, React >= 17)" as jsRuntime
  component "React Reconciler\ndiff + commit to DOM" as reconciler
  artifact "Rendered DOM\n<table>, <thead>, <tbody>, <nav>" as dom

  htmlParser --> cssEngine  : parse <link> → app.css
  htmlParser --> jsRuntime  : parse <script> → app.js
  jsRuntime  --> reconciler : React.render()
  reconciler --> dom        : Table & Pagination output

  note right of cssEngine
    CSS custom properties
    resolve at paint time:
    --rtl-* vars drive
    light / dark theming
  end note
}

cdn --> htmlParser : HTTP GET (index.html + assets)

' ─────────────────────────────────────────────────────────
' OPTIONAL: SSR / Node environment
' ─────────────────────────────────────────────────────────
node "SSR Server\n(Next.js / Remix, Node.js 18+)" <<optional>> as ssr {
  component "Node.js Runtime\n(18+)" as nodeRuntime
  component "react-table-lib\n(CJS build)" as libSSR

  localPkg --> libSSR      : require() via CJS entry
  libSSR   --> nodeRuntime : ReactDOMServer.renderToString()
}

note bottom of ssr
  SSR uses the CommonJS
  bundle (dist/index.cjs).
  typeof document guard
  prevents style injection
  on the server.
  Pre-rendered HTML is
  hydrated by the browser
  JS bundle.
end note

@enduml
```

---

## Mermaid Alternative

```mermaid
graph TD
  subgraph DEV["Developer Workstation (Build)"]
    SRC["Source Files\nTypeScript / TSX / CSS"]
    VITE["Vite + Rollup Bundler\nnpm run build"]
    ESM["dist/index.js (ESM)"]
    CJS["dist/index.cjs (CJS)"]
    DTS["dist/index.d.ts (Types)"]
    CSS["dist/index.css (Styles)"]

    SRC --> VITE
    VITE --> ESM
    VITE --> CJS
    VITE --> DTS
    VITE --> CSS
  end

  subgraph REGISTRY["npm Registry"]
    PKG["react-table-lib@x.y.z\n(published tarball)"]
  end

  ESM --> PKG
  CJS --> PKG
  DTS --> PKG
  CSS --> PKG

  subgraph HOST_BUILD["Host Application (Build)"]
    PM["Package Manager\nnpm install"]
    LOCAL["node_modules/react-table-lib"]
    HOST_SRC["Host Source\nTSX imports"]
    HOST_BUNDLER["Host Bundler\nVite / webpack 5"]
    BUNDLE["Host Bundle\nJS + CSS"]

    PKG --> PM
    PM --> LOCAL
    LOCAL --> HOST_SRC
    HOST_SRC --> HOST_BUNDLER
    HOST_BUNDLER --> BUNDLE
  end

  subgraph BROWSER["End-User Browser (Runtime)"]
    REACT["React >= 18"]
    LIB_RT["react-table-lib\ninlined in bundle"]
    DOM["Rendered DOM\ntable · nav"]

    BUNDLE --> REACT
    BUNDLE --> LIB_RT
    REACT --> DOM
    LIB_RT --> DOM
  end

  subgraph SSR["SSR Server — optional\nNext.js / Remix"]
    NODE["Node.js Runtime"]
    LIB_SSR["react-table-lib\nCJS build"]

    LOCAL --> LIB_SSR
    LIB_SSR --> NODE
  end
```

---

## Deployment Nodes — Summary

| Node                         | Role                                                                                    | Notes                                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Developer Workstation**    | Compiles TypeScript source into ESM, CJS, type declarations, and CSS bundles via Vite   | Triggered by `npm run build`; `prepublishOnly` runs full CI before `npm publish`                                           |
| **npm Registry**             | Hosts the versioned tarball                                                             | Consumers install via `npm install react-table-lib`                                                                        |
| **Host Application — Build** | Installs the package, resolves imports, tree-shakes, and produces a final JS+CSS bundle | Bundlers supporting `exports` map (Vite, webpack 5, Rollup) auto-select ESM; legacy toolchains fall back to CJS via `main` |
| **CDN / Static Host**        | Serves the compiled JS, CSS, and HTML over HTTPS to end users                           | Any static host works (Vercel, S3+CloudFront, Nginx); no server-side logic required                                        |
| **End-User Browser**         | Executes the inlined library code as part of the host bundle                            | Requires React ≥ 17 as a peer dependency; CSS custom properties power light/dark theming                                   |
| **SSR Server** _(optional)_  | Renders components server-side using the CJS bundle via `require()`                     | Styles must still be imported in the client entry point; no automatic CSS injection                                        |

---

## Key Deployment Constraints

- **No automatic style injection** — consumers must add `import 'react-table-lib/style'` in their client entry point.
- **Peer dependencies** — `react` and `react-dom` ≥ 17 must be present in the host application; they are **not** bundled.
- **ES2020 target** — the compiled output uses ES2020 syntax; IE11 is not supported.
- **TypeScript ≥ 4.7** — required for `moduleResolution: "bundler"` compatibility; type declarations ship with the package (no `@types/*` needed).
- **SSR compatibility** — the CJS bundle supports server-side rendering; hydration on the client reuses the same component tree.
