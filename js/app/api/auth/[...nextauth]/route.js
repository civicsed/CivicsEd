import NextAuth from "next-auth";
import EmailProvider from "next-auth/providers/email";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
export const authOptions = {
    adapter: PrismaAdapter(prisma),
    providers: [
        EmailProvider({
            server: {
                host: process.env.NEXT_PUBLIC_SMTP_HOST,
                port: Number(process.env.NEXT_PUBLIC_SMTP_PORT),
                auth: {
                    user: process.env.NEXT_PUBLIC_SMTP_USER,
                    pass: process.env.NEXT_PUBLIC_SMTP_PASSWORD,
                },
            },
            from: process.env.NEXT_PUBLIC_EMAIL_FROM,
        }),
    ],
    pages: {
        signIn: "/signin",
        verifyRequest: "/signin?checkEmail=1",
    },
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "database",
    },
};
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
