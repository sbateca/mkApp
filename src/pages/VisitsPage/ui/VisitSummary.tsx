import {Stack, Typography} from "@mui/material";
import {Visit} from "../../../entities/visit";
import {displayDateTime} from "../lib/calendar";

export const VisitSummary = ({visit}: {visit: Visit}) => (
  <Stack spacing={0.5}>
    <Typography variant="body2">
      {displayDateTime.format(new Date(visit.startsAt))} –{" "}
      {displayDateTime.format(new Date(visit.endsAt))}
    </Typography>
    <Typography variant="body2">Lugar: {visit.location}</Typography>
    <Typography variant="body2">Recolector: {visit.collectorName}</Typography>
  </Stack>
);
