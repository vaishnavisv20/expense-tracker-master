Step 1 : Create a folder called expensetracker
Step 2 : Open the folder in vs code
Step 3 : Run the command `npx create-next-app@latest .`
Step 4 : DB Setup
Install Dependencies

```
npm install @prisma/client @prisma/adapter-neon dotenv
npm install prisma --save-dev
```

Run the command

```
npx prisma init --output ../src/generated/prisma
```

add this "import "dotenv/config";" line of code at the top of the file prisma.config.ts

Step 5 : Get your connection strings
From your Neon Console, click Connect and copy both connection strings:

Pooled connection (has -pooler in the hostname): for your application
Direct connection: for Prisma CLI commands (migrations, introspection)

Add the connection string to your .env file
DATABASE_URL="postgresql://neondb_owner:[EMAIL_ADDRESS]/neondb?sslmode=require&channel_binding=require"

Step 6 : Add the following code to your package.json file

"scripts": {
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "biome check",
"format": "biome format --write",
"db:generate": "prisma generate",
"db:push": "prisma db push",
"db:pull": "prisma db pull",
"db:studio": "prisma db studio"
}

create utils folder in the src folder
add this code to the file src/utils/db.ts

````ts import { PrismaClient } from '@/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import 'dotenv/config';

const adapter = new PrismaNeon({
connectionString: process.env.DATABASE_URL!,
});```

export const prisma = new PrismaClient({ adapter });

Step 7 : Run the command `npm run db:generate`

Step 8 : Auth setup using better-auth

npm install better-auth
add this BETTER_AUTH_SECRET=IoTo26U19Rw2AmNiLHMeJGUNzvfkFLjt in the .env file

Step 9 : in src/utils/ folder create auth.ts file and add this code

```ts
import { betterAuth } from "better-auth";
import { neon } from "better-auth/adapters/neon";
import { env } from "@/env";

export const { auth, handlers, signIn, signOut } = betterAuth({
  adapter: neon({
    connectionString: env.DATABASE_URL,
  }),
  database: {
    schema: "public",
  },
  emailAndPassword: {
    enabled: true,
  },
  email: {
    enabled: true,
    from: "[EMAIL_ADDRESS]",
  },
  social: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
});
````

Step 10 : add this code to the file src/app/api/auth/[...all]/route.ts

```ts
import { auth } from '@/utils/auth';
import { toNextJsHandler } from 'better-auth/next-js';

export const { POST, GET } = toNextJsHandler(auth);
```

Step 11 : add this code to the file src/utils/auth-client.ts

```ts
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
    baseURL: 'http://localhost:3000',
});
```
