
"use client";

import React from "react";
import { SuperTokensWrapper } from "supertokens-auth-react";
import SuperTokens from "supertokens-auth-react";
import ThirdPartyEmailPassword, {
  Google,
} from "supertokens-auth-react/recipe/thirdpartyemailpassword";
import Session from "supertokens-auth-react/recipe/session";
import { useRouter } from "next/navigation";

// We need to initilaise SuperTokens only on the client side
if (typeof window !== "undefined") {
  SuperTokens.init({
    appInfo: {
      appName: process.env.NEXT_PUBLIC_APP_NAME || "BseePortal",
      apiDomain: process.env.NEXT_PUBLIC_WEBSITE_DOMAIN || "http://localhost:9002",
      websiteDomain: process.env.NEXT_PUBLIC_WEBSITE_DOMAIN || "http://localhost:9002",
      apiBasePath: "/api/auth",
      websiteBasePath: "/auth",
    },
    recipeList: [
      ThirdPartyEmailPassword.init({
        signInAndUpFeature: {
          providers: [Google.init()],
        },
      }),
      Session.init({
        onHandleEvent: async (context) => {
            if (context.action === "UNAUTHORISED") {
                // The user has been logged out, redirect them to the login page.
                // This can happen if the session has expired, or if it was manually revoked.
                window.location.href = "/";
            }
        }
      }),
    ],
  });
}

export default function SuperTokensProvider({ children }: { children: React.ReactNode }) {
  return <SuperTokensWrapper>{children}</SuperTokensWrapper>;
}
