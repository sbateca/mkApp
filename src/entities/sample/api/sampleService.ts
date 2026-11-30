import {Sample} from "../../../entities/sample/model/Sample";
import EnvManager from "../../../config/EnvManager";
import {axiosResponseToSamples} from "../../../entities/sample/lib/sampleMapper";
import {apiClient} from "../../../shared/api/apliClient";
import {BaseRoutes} from "../../../utils/constants/baseRoutes";

const sampleRequest = (sample: Sample) => ({
  sampleCode: sample.sampleCode,
  sampleTypeId: sample.sampleType.id,
  clientId: sample.client.id,
  getSampleDate: sample.getSampleDate,
  receptionDate: sample.receptionDate,
  analysisDate: sample.analysisDate,
  sampleLocation: sample.sampleLocation,
  responsable: sample.responsable,
});

export const getSamplesService = async (
  hasReport?: boolean,
): Promise<Sample[]> => {
  const query = hasReport === undefined ? "" : "?hasReport=" + hasReport;
  const response = await apiClient.get<Sample[]>(
    `${EnvManager.BACKEND_URL}${BaseRoutes.SAMPLES}${query}`,
  );
  return axiosResponseToSamples(response);
};

export const getSampleByIdService = async (
  sampleId: string,
): Promise<Sample> => {
  const response = await apiClient.get<Sample>(
    `${EnvManager.BACKEND_URL}${BaseRoutes.SAMPLES}/${sampleId}`,
  );
  return axiosResponseToSamples(response)[0];
};

export const createSampleService = async (sample: Sample): Promise<Sample> => {
  const response = await apiClient.post(
    `${EnvManager.BACKEND_URL}${BaseRoutes.SAMPLES}`,
    sampleRequest(sample),
  );
  return axiosResponseToSamples(response)[0];
};

export const editSampleService = async (
  sampleId: string,
  sample: Sample,
): Promise<Sample> => {
  const response = await apiClient.put(
    `${EnvManager.BACKEND_URL}${BaseRoutes.SAMPLES}/${sampleId}`,
    sampleRequest(sample),
  );
  return axiosResponseToSamples(response)[0];
};

export const deleteSampleService = async (
  sampleId: string,
): Promise<Sample> => {
  const response = await apiClient.delete(
    `${EnvManager.BACKEND_URL}${BaseRoutes.SAMPLES}/${sampleId}`,
  );
  return axiosResponseToSamples(response)[0];
};

export const createSampleFromVisit = (
  fields: Record<string, string>,
  visitId: string,
  clientId: string,
) => apiClient.post(BaseRoutes.SAMPLES, {...fields, visitId, clientId});
