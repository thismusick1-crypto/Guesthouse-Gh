import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAdminLogin, useGetAdminSession, getGetAdminSessionQueryKey } from "@workspace/api-client-react";
import { setToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

export default function AdminLoginPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: session } = useGetAdminSession({
    query: { queryKey: getGetAdminSessionQueryKey(), retry: false },
  });

  useEffect(() => {
    if (session?.authenticated) setLocation("/admin");
  }, [session, setLocation]);

  const login = useAdminLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  function onSubmit(data: FormData) {
    login.mutate(
      { data },
      {
        onSuccess: (res) => {
          if (res.token) {
            setToken(res.token);
          }
          queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
          setLocation("/admin");
        },
      }
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "linear-gradient(135deg, hsl(220,80%,12%) 0%, hsl(220,80%,20%) 55%, hsl(214,89%,38%) 100%)",
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[hsl(214,89%,52%)] flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
            GG
          </div>
          <h1 className="text-2xl font-bold text-[hsl(220,80%,15%)]">Admin Login</h1>
          <p className="text-muted-foreground text-sm mt-1">Ghana Guesthouse Directory</p>
        </div>

        {login.isError && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-3 rounded-lg mb-5">
            Invalid username or password.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="form-admin-login">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Username</label>
            <input
              {...register("username")}
              type="text"
              autoComplete="username"
              className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
              data-testid="input-username"
            />
            {errors.username && <p className="text-destructive text-xs mt-1">{errors.username.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Password</label>
            <input
              {...register("password")}
              type="password"
              autoComplete="current-password"
              className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
              data-testid="input-password"
            />
            {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
          </div>
          <button
            type="submit"
            disabled={login.isPending}
            className="w-full bg-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,45%)] disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors mt-2 shadow-md"
            data-testid="button-login"
          >
            {login.isPending ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
