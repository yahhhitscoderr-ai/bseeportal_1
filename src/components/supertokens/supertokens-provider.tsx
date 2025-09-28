
"use client";

import React, { useEffect } from "react";
import { SuperTokensWrapper } from "supertokens-auth-react";
import SuperTokens from "supertokens-auth-react";
import ThirdPartyEmailPassword, {
  Google,
} from "supertokens-auth-react/recipe/thirdpartyemailpassword";
import Session from "supertokens-auth-react/recipe/session";
import { redirectToAuth } from "supertokens-auth-react/recipe/thirdpartyemailpassword";
import { useRouter } from "next/navigation";

// We need to initilaise SuperTokens only on the client side
if (typeof window !== "undefined") {
  SuperTokens.init({
    appInfo: {
      appName: process.env.NEXT_PUBLIC_APP_NAME || "BseePortal",
      apiDomain: process.env.NEXT_PUBLIC_API_DOMAIN || "http://localhost:9002",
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
      Session.init(),
    ],
  });
}

export default function SuperTokensProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();

    useEffect(() => {
        const onInvalidSession = async () => {
            if (!(await Session.doesSessionExist())) {
                router.push("/");
            }
        };

        // Add session listener
        const listenerId = Session.addEventListener(onInvalidSession);

        return () => {
            // Cleanup listener
            Session.removeEventListener(listenerId);
        };
    }, [router]);

  return <SuperTokensWrapper>{children}</SuperTokensWrapper>;
}
