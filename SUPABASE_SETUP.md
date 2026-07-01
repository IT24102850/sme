# Connecting to Supabase

This guide provides step-by-step instructions to connect your Kadey application to a live, production-ready Supabase database. This will replace the local `data/kadey.json` file with a powerful and scalable PostgreSQL database, which is required for real-world use.

## Step 1: Create a Supabase Project

First, you need a Supabase project to host your database and provide authentication services.

1.  Navigate to supabase.com and either sign up for a free account or log in.
2.  On your dashboard, click **+ New project**.
3.  Choose an organization, give your project a **Name** (e.g., "kadey-ledger"), and generate a secure **Database Password** (save this password somewhere safe).
4.  Select a **Region** that is closest to you or your users for best performance.
5.  Click **Create new project** and wait a few minutes for the infrastructure to be provisioned.

## Step 2: Set Up the Database Schema

Your local project already contains the complete database structure in `supabase/schema.sql`. You need to run this script in your Supabase project to create all the necessary tables.

1.  In the Supabase dashboard for your new project, find the **SQL Editor** in the left-hand menu (it's an icon with "SQL" on it).
2.  Click **+ New query**.
3.  Open the `supabase/schema.sql` file from your local project code.
4.  Copy the entire contents of the file.
5.  Paste the copied SQL into the Supabase SQL Editor.
6.  Click the **RUN** button. This will execute the script and create all the tables your application needs, like `accounts`, `users`, `customers`, etc.

## Step 3: Get Your Supabase API Credentials

Your backend server needs credentials to securely connect to your Supabase project.

1.  In the Supabase dashboard, navigate to **Project Settings** (the gear icon in the bottom-left).
2.  Select the **API** tab from the settings menu.
3.  You will need two values from this page:
    -   **Project URL**: Found under the "Project URL" section. This will be your `SUPABASE_URL`.
    -   **`service_role` Key**: Found under "Project API Keys". Click "Show" and copy the key labeled `service_role`. **Do not use the `anon` key.** The service role key is required for the server to have full access to the database. This will be your `SUPABASE_SERVICE_ROLE_KEY`.

## Step 4: Configure Your Local Environment

Now, you need to provide these credentials to your backend server by creating a local environment file.

1.  In the root directory of your project (e.g., `d:\My projects\ULTRON\sme`), find or create a file named `.env`.
2.  Open the `.env` file and add the credentials you copied in the previous step:

    ```env
    SUPABASE_URL=YOUR_PROJECT_URL
    SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
    ```

3.  Replace `YOUR_PROJECT_URL` and `YOUR_SERVICE_ROLE_KEY` with the actual values from your Supabase project settings.

## Step 5: Restart the Server

To apply these new environment variables, you must restart your application.

1.  If your server is currently running, stop it by pressing `Ctrl+C` in the terminal.
2.  Restart both the frontend and backend servers using the full-stack development script:

    ```bash
    npm run dev:full
    ```

Your application is now connected to your live Supabase database! All data will be read from and written to Supabase instead of the local `kadey.json` file.