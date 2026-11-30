import AuthForm from "@/components/AuthForm";

interface LoginPageProps {
  searchParams: Promise<{ email?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { email, error } = await searchParams;

  return (
    <AuthForm
      mode="login"
      defaultEmail={email}
      initialError={
        error === "oauth"
          ? "Google sign-in didn't complete. Please try again."
          : undefined
      }
    />
  );
}
