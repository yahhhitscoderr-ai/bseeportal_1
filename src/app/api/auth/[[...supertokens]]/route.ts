
import { superTokensNextWrapper } from 'supertokens-node/nextjs'
import { middleware } from 'supertokens-node/framework/express'
import { NextRequest, NextResponse } from 'next/server'
import SuperTokens from 'supertokens-node'
import {
  ThirdPartyEmailPasswordPreBuiltUI,
} from "supertokens-node/recipe/thirdpartyemailpassword/prebuiltui"
import Session from 'supertokens-node/recipe/session'
import Dashboard from "supertokens-node/recipe/dashboard"
import { SMTPService } from "supertokens-node/recipe/emailpassword/emaildelivery/services/smtp"

let smtpSettings: any = undefined;

if (process.env.SMTP_HOST) {
    smtpSettings = {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        from: {
            name: process.env.SMTP_FROM_NAME || "BseePortal",
            email: process.env.SMTP_FROM_EMAIL || "no-reply@bseeportal.com",
        },
        auth: {
            user: process.env.SMTP_USER || "",
            pass: process.env.SMTP_PASS || "",
        },
        secure: process.env.SMTP_SECURE === "true",
    }
}

SuperTokens.init({
  framework: 'nextjs',
  supertokens: {
    connectionURI: process.env.SUPERTOKENS_CONNECTION_URI || "",
    apiKey: process.env.SUPERTOKENS_API_KEY || "",
  },
  appInfo: {
    appName: process.env.NEXT_PUBLIC_APP_NAME || "BseePortal",
    apiDomain: process.env.NEXT_PUBLIC_WEBSITE_DOMAIN || process.env.API_DOMAIN || "http://localhost:9002",
    websiteDomain: process.env.NEXT_PUBLIC_WEBSITE_DOMAIN || process.env.WEBSITE_DOMAIN || "http://localhost:9002",
    apiBasePath: '/api/auth',
    websiteBasePath: '/auth',
  },
  recipeList: [
    ThirdPartyEmailPasswordPreBuiltUI.init({
       override: {
        apis: (originalImplementation) => {
          return {
            ...originalImplementation,
            // We override the email/password sign up API
            emailPasswordSignUpPOST: async function (input) {
              if (originalImplementation.emailPasswordSignUpPOST === undefined) {
                throw new Error("Should never come here");
              }

              // First we call the original implementation of the API.
              let response = await originalImplementation.emailPasswordSignUpPOST(input);

              // If the response from the original implementation is OK...
              if (response.status === "OK") {
                // ...and a session was created...
                if (response.session !== undefined) {
                  let { id, email } = response.user;
                  // TODO: here you can link the user with your own user table in your database.
                  console.log("New User Signed Up:", {id, email});
                }
              }
              return response;
            },
            
            emailPasswordSignInPOST: async function (input) {
                 if (originalImplementation.emailPasswordSignInPOST === undefined) {
                    throw new Error("Should never come here");
                }
                
                let response = await originalImplementation.emailPasswordSignInPOST(input);

                if (response.status === "OK") {
                    console.log("User signed in:", response.user.email);
                }
                return response;
            }
          }
        }
       },
       ...(smtpSettings && {
          emailDelivery: {
              service: new SMTPService(smtpSettings)
          }
       })
    }),
    Session.init(),
    Dashboard.init(),
  ],
})

async function superTokensHandler(request: NextRequest): Promise<NextResponse> {
  const response = new NextResponse()

  await superTokensNextWrapper(
    async (next) => {
      await middleware()(request as any, response as any, next)
    },
    request as any,
    response as any
  )

  return response
}

export {
  superTokensHandler as GET,
  superTokensHandler as POST,
  superTokensHandler as DELETE,
  superTokensHandler as PUT,
  superTokensHandler as PATCH,
}
