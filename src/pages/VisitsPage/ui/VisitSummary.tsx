import {useInterfaceTranslation} from "../../../shared/i18n/useInterfaceTranslation";
import {Stack, Typography} from "@mui/material";
import {Visit} from "../../../entities/visit";
import {visitDateFormats} from "../lib/calendar";

export const VisitSummary = ({visit}: {visit: Visit}) => {
  const {t, language} = useInterfaceTranslation();
  const {displayDateTime} = visitDateFormats[language];
  return (
    <Stack spacing={0.5}>
      <Typography variant="body2">
        {displayDateTime.format(new Date(visit.startsAt))} –{" "}
        {displayDateTime.format(new Date(visit.endsAt))}
      </Typography>
      <Typography variant="body2">
        {t("Location")}: {visit.location}
      </Typography>
      <Typography variant="body2">
        {t("Collector")}: {visit.collectorName}
      </Typography>
    </Stack>
  );
};
