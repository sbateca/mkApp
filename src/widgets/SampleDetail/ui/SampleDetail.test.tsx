import {setWorkspaceTestRole} from "../../../shared/test/setWorkspaceTestRole";
import {mockData, renderSampleDetail} from "./SampleDetail.test.page";

describe("SampleDetail", () => {
  beforeEach(() => {
    setWorkspaceTestRole("Admin");
    jest.clearAllMocks();
  });

  it("should render the sample detail successfully", async () => {
    const {screen} = renderSampleDetail();

    expect(screen.getByText("Mock title")).toBeInTheDocument();
    expect(screen.getByText("Close")).toBeInTheDocument();

    expect(
      screen.getByDisplayValue(mockData.expectedData.sampleCode),
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue(mockData.expectedData.sampleLocation),
    ).toBeInTheDocument();
  });
});
