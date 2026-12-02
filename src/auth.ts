import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { db } from "@/lib/db";

export const googleAuthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.AUTH_SECRET);
export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  providers: googleAuthEnabled ? [Google({clientId:process.env.GOOGLE_CLIENT_ID!,clientSecret:process.env.GOOGLE_CLIENT_SECRET!})] : [],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  callbacks: {
    signIn({account,profile}) {
      return account?.provider === "google" && typeof account.providerAccountId === "string" && profile?.email_verified === true;
    },
    async jwt({token,account}) {
      if(account?.provider==="google"){
        const user=await db().user.upsert({
          where:{provider_providerSubject:{provider:"google",providerSubject:account.providerAccountId}},
          create:{provider:"google",providerSubject:account.providerAccountId},
          update:{},select:{id:true},
        });
        token.studyUserId=user.id;
      }
      return token;
    },
    session({session,token}) {
      if(session.user)session.user.id=typeof token.studyUserId==="string"?token.studyUserId:"";
      return session;
    },
  },
});
