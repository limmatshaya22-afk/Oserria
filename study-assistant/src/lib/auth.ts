import { supabase } from "@/lib/supabase";

export type Student = {
  id: string;
  email: string;
  displayName: string | null;
};

type AuthChange = { student: Student | null; ready: boolean };

async function readStudent(): Promise<AuthChange> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.user) {
    return { student: null, ready: true };
  }

  const user = data.session.user;
  return {
    ready: true,
    student: {
      id: user.id,
      email: user.email ?? "Email not available",
      displayName:
        (user.user_metadata?.full_name as string | undefined)?.trim() || null,
    },
  };
}

export function onAuthChange(
  callback: (change: AuthChange) => void,
): () => void {
  const { data } = supabase.auth.onAuthStateChange(() => {
    void (async () => {
      callback(await readStudent());
    })();
  });

  void (async () => {
    callback(await readStudent());
  })();

  return () => data.subscription.unsubscribe();
}

export async function signUp(email: string, password: string, name: string) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name.trim() } },
  });
  return error?.message ?? null;
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error?.message ?? null;
}

export async function signOutStudent() {
  await supabase.auth.signOut();
}
