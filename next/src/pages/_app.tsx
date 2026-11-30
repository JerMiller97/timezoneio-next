import Head from "next/head";
import { type AppType } from "next/app";

import { trpc } from "../utils/trpc";
import { ClockProvider } from "src/components/ClockProvider";

import "../styles/globals.css";

const MyApp: AppType = ({ Component, pageProps }) => {
  return (
    <>
      <Head>
        <link rel="shortcut icon" href="/favicon.png" />
      </Head>
      <ClockProvider>
        <Component {...pageProps} />
      </ClockProvider>
    </>
  );
};

export default trpc.withTRPC(MyApp);
