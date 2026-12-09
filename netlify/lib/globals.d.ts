// Netlify Functions runtime global (https://docs.netlify.com/functions/api/#netlify-env)
declare const Netlify: { env: { get(key: string): string | undefined } };
