/**
 * ============================================
 * SUPABASE HELPER FUNCTIONS
 * ============================================
 * This file contains helper functions for
 * interacting with the database.
 */

import { supabase } from "@/integrations/supabase/client";

// ---- AUTH HELPERS ----

/** Sign up a new user with email and password */
export async function signUpUser(email: string, password: string, displayName: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: window.location.origin,
    },
  });
  return { data, error };
}

/** Log in an existing user */
export async function loginUser(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

/** Log out the current user */
export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

// ---- PROFILE HELPERS ----

/** Get a user's profile by their user_id */
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();
  return { data, error };
}

/** Update the current user's profile */
export async function updateProfile(userId: string, updates: { display_name?: string; bio?: string; avatar_url?: string }) {
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("user_id", userId)
    .select()
    .single();
  return { data, error };
}

/** Upload an avatar image and return its public URL */
export async function uploadAvatar(userId: string, file: File) {
  const fileExt = file.name.split(".").pop();
  const filePath = `${userId}/avatar.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) return { url: null, error: uploadError };

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return { url: data.publicUrl, error: null };
}

// ---- QUESTION HELPERS ----

/**
 * Get all questions for a specific category and level.
 * category: "english" or "math"
 * level: 1 to 5
 */
export async function getQuestions(category: string, level: number) {
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .eq("category", category)
    .eq("level", level)
    .order("created_at", { ascending: true });
  return { data, error };
}

// ---- QUIZ RESULT HELPERS ----

/** Save the result of a completed quiz */
export async function saveQuizResult(
  userId: string,
  category: string,
  level: number,
  correctCount: number,
  incorrectCount: number,
  answers: Array<{ questionId: string; selected: string; correct: string; isCorrect: boolean }>
) {
  const { data, error } = await supabase.from("quiz_results").insert({
    user_id: userId,
    category,
    level,
    correct_count: correctCount,
    incorrect_count: incorrectCount,
    answers: JSON.parse(JSON.stringify(answers)),
  }).select().single();
  return { data, error };
}

/** Get all quiz results for a user */
export async function getUserResults(userId: string) {
  const { data, error } = await supabase
    .from("quiz_results")
    .select("*")
    .eq("user_id", userId)
    .order("completed_at", { ascending: false });
  return { data, error };
}

/** Get stats for a user (total tests, correct, incorrect) */
export async function getUserStats(userId: string) {
  const { data, error } = await supabase
    .from("quiz_results")
    .select("correct_count, incorrect_count")
    .eq("user_id", userId);

  if (error || !data) return { totalTests: 0, totalCorrect: 0, totalIncorrect: 0 };

  return {
    totalTests: data.length,
    totalCorrect: data.reduce((sum, r) => sum + r.correct_count, 0),
    totalIncorrect: data.reduce((sum, r) => sum + r.incorrect_count, 0),
  };
}
