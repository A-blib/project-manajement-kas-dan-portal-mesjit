import { createClient } from "@supabase/supabase-js";

const {
  NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SECRET_KEY,
  SUPERADMIN_EMAIL = "superadmin@masjid.local",
  SUPERADMIN_PASSWORD = "super123",
  SUPERADMIN_USERNAME = "superadmin",
  SUPERADMIN_NAME = "Ahmad Fauzi",
} = process.env;

if (!NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY. Fill .env.local first.",
  );
  process.exit(1);
}

const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function findUserByEmail(email) {
  let page = 1;

  while (page < 20) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 100,
    });

    if (error) {
      throw error;
    }

    const user = data.users.find((item) => item.email === email);

    if (user || data.users.length < 100) {
      return user;
    }

    page += 1;
  }

  return null;
}

async function ensureAuthUser() {
  const existingUser = await findUserByEmail(SUPERADMIN_EMAIL);

  if (existingUser) {
    const { data, error } = await supabase.auth.admin.updateUserById(
      existingUser.id,
      {
        password: SUPERADMIN_PASSWORD,
        email_confirm: true,
        user_metadata: {
          full_name: SUPERADMIN_NAME,
          username: SUPERADMIN_USERNAME,
          role: "Super Admin",
        },
      },
    );

    if (error) {
      throw error;
    }

    return data.user;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: SUPERADMIN_EMAIL,
    password: SUPERADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: {
      full_name: SUPERADMIN_NAME,
      username: SUPERADMIN_USERNAME,
      role: "Super Admin",
    },
  });

  if (error) {
    throw error;
  }

  return data.user;
}

async function ensureProfile(authUser) {
  const { error } = await supabase.from("profiles").upsert(
    {
      auth_user_id: authUser.id,
      auth_email: SUPERADMIN_EMAIL,
      username: SUPERADMIN_USERNAME,
      full_name: SUPERADMIN_NAME,
      role: "Super Admin",
      status: "Aktif",
    },
    {
      onConflict: "username",
    },
  );

  if (error) {
    throw error;
  }
}

try {
  const authUser = await ensureAuthUser();
  await ensureProfile(authUser);

  console.log("Supabase superadmin is ready:");
  console.log(`- username: ${SUPERADMIN_USERNAME}`);
  console.log(`- email: ${SUPERADMIN_EMAIL}`);
  console.log(`- password: ${SUPERADMIN_PASSWORD}`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
