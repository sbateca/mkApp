import {
  selectDownloadReport,
  useReportStore,
} from "../../../../entities/report";
import {
  REPORT_CONTENT_NOT_FOUND,
  REPORT_FAILED_DOWNLOAD_TEXT,
  REPORT_SUCCESSFULLY_DOWNLOAD_START_TEXT,
} from "../../../../utils/constants";
import {SnackBarSeverity} from "../../../../utils/enums";
import {selectShowSnackBarMessage, useSnackBarStore} from "../../../snackbar";

export const useDownloadReport = () => {
  const downloadReport = useReportStore(selectDownloadReport);
  const showSnackBarMessage = useSnackBarStore(selectShowSnackBarMessage);

  const handleDownloadReport = async (reportId: string) => {
    try {
      const pdf = await downloadReport(reportId);

      if (!pdf?.size) {
        throw new Error(REPORT_CONTENT_NOT_FOUND);
      }

      downloadPdf(pdf, `reporte-${reportId}.pdf`);

      showSnackBarMessage(
        REPORT_SUCCESSFULLY_DOWNLOAD_START_TEXT,
        SnackBarSeverity.SUCCESS,
      );
    } catch {
      showSnackBarMessage(REPORT_FAILED_DOWNLOAD_TEXT, SnackBarSeverity.ERROR);
    }
  };

  const downloadPdf = (blob: Blob, fileName: string): void => {
    // eslint-disable-next-line n/no-unsupported-features/node-builtins
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName;
    link.click();

    // eslint-disable-next-line n/no-unsupported-features/node-builtins
    URL.revokeObjectURL(blobUrl);
  };

  return {handleDownloadReport};
};
