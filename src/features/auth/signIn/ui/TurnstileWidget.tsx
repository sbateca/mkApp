import {useEffect, useRef, useState} from "react";
import {Alert, Box, Button} from "@mui/material";
import {useInterfaceTranslation} from "../../../../shared/i18n/useInterfaceTranslation";

type Turnstile = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: "flexible";
      language: string;
      "response-field": false;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "timeout-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};

const getTurnstile = () =>
  (window as Window & {turnstile?: Turnstile}).turnstile;

let pendingScript: Promise<Turnstile> | undefined;

const loadTurnstile = (): Promise<Turnstile> => {
  const ready = getTurnstile();
  if (ready) return Promise.resolve(ready);
  if (!pendingScript) {
    pendingScript = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const fail = () => {
        script.remove();
        reject(new Error("Could not load security verification."));
      };
      script.onerror = fail;
      script.onload = () => {
        const api = getTurnstile();
        if (api) resolve(api);
        else fail();
      };
      document.head.appendChild(script);
    }).catch((error: unknown) => {
      pendingScript = undefined;
      throw error;
    });
  }
  return pendingScript;
};

type Props = {
  siteKey: string;
  onToken: (token: string) => void;
};

export const TurnstileWidget = ({siteKey, onToken}: Props) => {
  const {t, language} = useInterfaceTranslation();
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let removeWidget: (() => void) | undefined;
    const clearToken = () => {
      if (active) onToken("");
    };
    const fail = () => {
      if (!active) return;
      clearToken();
      setFailed(true);
    };

    clearToken();
    setFailed(false);
    void loadTurnstile()
      .then((api) => {
        if (!active || !container.current) return;
        const id = api.render(container.current, {
          sitekey: siteKey,
          action: "login",
          size: "flexible",
          language,
          "response-field": false,
          callback: (token) => {
            if (active) {
              onToken(token);
              setFailed(false);
            }
          },
          "expired-callback": clearToken,
          "timeout-callback": fail,
          "error-callback": fail,
        });
        removeWidget = () => api.remove(id);
      })
      .catch(fail);

    return () => {
      active = false;
      removeWidget?.();
    };
  }, [siteKey, onToken, language, attempt]);

  return (
    <Box>
      <Box ref={container} />
      {failed && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setAttempt((previous) => previous + 1)}
            >
              {t("Retry")}
            </Button>
          }
        >
          {t("Could not load security verification.")}
        </Alert>
      )}
    </Box>
  );
};
