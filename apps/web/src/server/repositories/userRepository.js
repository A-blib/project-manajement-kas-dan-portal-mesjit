import { defaultUsers, roleAccess } from "@/data/auth";
import { hasSupabaseServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

export async function listUsers() {
  if (!hasSupabaseServerEnv()) {
    return {
      users: defaultUsers,
      source: "fallback",
    };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, auth_user_id, auth_email, full_name, username, role, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return {
      users: defaultUsers,
      source: "fallback",
    };
  }

  return {
    users: data.map((user) => ({
      id: user.id,
      authUserId: user.auth_user_id,
      name: user.full_name,
      username: user.username,
      email: user.auth_email,
      role: user.role,
      status: user.status,
    })),
    source: "supabase",
  };
}

export async function getUserById(id) {
  if (!hasSupabaseServerEnv()) {
    return defaultUsers.find((user) => String(user.id) === String(id));
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, auth_user_id, auth_email, full_name, username, role, status")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    authUserId: data.auth_user_id,
    name: data.full_name,
    username: data.username,
    email: data.auth_email,
    role: data.role,
    status: data.status,
  };
}

export async function listRoles() {
  return roleAccess;
}

export async function updateUser(id, payload) {
  if (!hasSupabaseServerEnv()) {
    return {
      user: {
        id,
        name: payload.name,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        status: payload.status || "Aktif",
      },
      source: "fallback",
    };
  }

  const supabase = createAdminClient();
  const existingUser = await getUserById(id);

  if (existingUser.role === "Super Admin" && payload.role !== "Super Admin") {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "Super Admin");

    if (countError) {
      throw new Error(countError.message);
    }

    if (count <= 1) {
      throw new Error("Minimal harus ada satu super admin.");
    }
  }

  if (existingUser.authUserId) {
    const authPayload = {
      email: payload.email,
      user_metadata: {
        full_name: payload.name,
        username: payload.username,
        role: payload.role,
      },
    };

    if (payload.password) {
      authPayload.password = payload.password;
    }

    const { error: authError } = await supabase.auth.admin.updateUserById(
      existingUser.authUserId,
      authPayload,
    );

    if (authError) {
      throw new Error(authError.message);
    }
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      auth_email: payload.email,
      username: payload.username,
      full_name: payload.name,
      role: payload.role,
      status: payload.status || "Aktif",
    })
    .eq("id", id)
    .select("id, auth_user_id, auth_email, full_name, username, role, status")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: {
      id: data.id,
      authUserId: data.auth_user_id,
      name: data.full_name,
      username: data.username,
      email: data.auth_email,
      role: data.role,
      status: data.status,
    },
    source: "supabase",
  };
}

export async function deleteUser(id) {
  if (!hasSupabaseServerEnv()) {
    return {
      id,
      source: "fallback",
    };
  }

  const supabase = createAdminClient();
  const existingUser = await getUserById(id);

  if (existingUser.role === "Super Admin") {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "Super Admin");

    if (countError) {
      throw new Error(countError.message);
    }

    if (count <= 1) {
      throw new Error("Super admin terakhir tidak boleh dihapus.");
    }
  }

  const { error } = await supabase.from("profiles").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  if (existingUser.authUserId) {
    const { error: authError } = await supabase.auth.admin.deleteUser(
      existingUser.authUserId,
    );

    if (authError) {
      throw new Error(authError.message);
    }
  }

  return {
    id,
    source: "supabase",
  };
}

export async function createUser(payload) {
  if (!hasSupabaseServerEnv()) {
    return {
      user: {
        id: Date.now(),
        name: payload.name,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        status: "Aktif",
      },
      source: "fallback",
      warning: "Supabase belum dikonfigurasi. User hanya dibuat sebagai preview.",
    };
  }

  const supabase = createAdminClient();
  const { data: authData, error: authError } =
    await supabase.auth.admin.createUser({
      email: payload.email,
      password: payload.password,
      email_confirm: true,
      user_metadata: {
        full_name: payload.name,
        username: payload.username,
        role: payload.role,
      },
    });

  if (authError) {
    throw new Error(authError.message);
  }

  const { data, error } = await supabase
    .from("profiles")
    .insert({
      auth_user_id: authData.user.id,
      auth_email: payload.email,
      username: payload.username,
      full_name: payload.name,
      role: payload.role,
      status: "Aktif",
    })
    .select("id, auth_user_id, full_name, username, auth_email, role, status")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: {
      id: data.id,
      authUserId: data.auth_user_id,
      name: data.full_name,
      username: data.username,
      email: data.auth_email,
      role: data.role,
      status: data.status,
    },
    source: "supabase",
  };
}
