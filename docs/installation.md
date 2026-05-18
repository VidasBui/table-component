# Installation

> Setup guide for `react-table-lib` — covers requirements, installation steps, and optional integrations.

---

## Table of Contents

1. [Requirements](#requirements)
2. [Peer Dependencies](#peer-dependencies)
3. [Installing the Library](#installing-the-library)
4. [Importing Styles](#importing-styles)
5. [Optional / Additional Components](#optional--additional-components)
6. [Development Setup](#development-setup)

---

## Requirements

| Requirement | Minimum Version                |
| ----------- | ------------------------------ |
| Node.js     | 18.x or later                  |
| npm         | 9.x or later                   |
| React       | 17.0.0 or later                |
| React DOM   | 17.0.0 or later                |
| TypeScript  | 5.x (optional but recommended) |

---

## Peer Dependencies

`react-table-lib` does **not** bundle React. You must have the following packages already installed in your project:

| Package     | Version    | Required |
| ----------- | ---------- | -------- |
| `react`     | `>=17.0.0` | Yes      |
| `react-dom` | `>=17.0.0` | Yes      |

Install them if not already present:

```bash
# npm
npm install react react-dom

# yarn
yarn add react react-dom

# pnpm
pnpm add react react-dom
```

---

## Installing the Library

```bash
# npm
npm install react-table-lib

# yarn
yarn add react-table-lib

# pnpm
pnpm add react-table-lib
```

---

## Importing Styles

The component styles are distributed as a separate CSS file. Import it once at the root of your application (e.g. `main.tsx` or `App.tsx`):

```ts
import 'react-table-lib/style';
```

Without this import the table will render without any default visual styling.

---

## Optional / Additional Components

The following integrations are **not required** but are commonly used alongside `react-table-lib`:

| Package                               | Purpose                                                      | Install                        |
| ------------------------------------- | ------------------------------------------------------------ | ------------------------------ |
| `react-router-dom`                    | Sync sort/pagination state with the URL (controlled mode)    | `npm install react-router-dom` |
| A CSS framework (e.g. Tailwind CSS)   | Apply custom utility classes via the `className` prop        | Refer to framework docs        |
| A form library (e.g. React Hook Form) | Handle row-level inline editing                              | `npm install react-hook-form`  |
| An icon library (e.g. `lucide-react`) | Replace default sort indicator icons via component overrides | `npm install lucide-react`     |

None of these packages are declared as peer dependencies — install only what your project needs.

---

## Development Setup

To contribute to or modify `react-table-lib` locally:

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd react-table-lib
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Build the library (watch mode)**

   ```bash
   npm run dev
   ```

4. **Run tests**

   ```bash
   npm test
   ```

5. **Run the full CI pipeline** (typecheck → lint → test → build → build verification)

   ```bash
   npm run ci
   ```

### Dev Dependencies Overview

These packages are used during development and are **not** shipped to consumers:

| Package                         | Purpose                               |
| ------------------------------- | ------------------------------------- |
| `vite` + `@vitejs/plugin-react` | Bundle and build the library          |
| `vite-plugin-dts`               | Generate TypeScript declaration files |
| `typescript`                    | Type checking                         |
| `vitest`                        | Unit and type testing                 |
| `@testing-library/react`        | React component testing utilities     |
| `@testing-library/jest-dom`     | Custom DOM matchers                   |
| `eslint` + plugins              | Linting                               |
| `prettier`                      | Code formatting                       |
