declare const __DOCS_DEV_URL__: string

export const docsUrl = import.meta.env.DEV ? __DOCS_DEV_URL__ : 'https://docs.jfdevelops.com'
