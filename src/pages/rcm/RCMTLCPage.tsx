import { RcmMatrixPage } from './RcmMatrixPage';
import { tlcMatrixDescriptor } from './tlc-matrix-descriptor';

interface RCMTLCPageProps {
  embedded?: boolean;
  filterBpmId?: string;
  workingYearOverride?: string;
  noGLFilter?: string;
}

export function RCMTLCPage(props: RCMTLCPageProps) {
  return <RcmMatrixPage descriptor={tlcMatrixDescriptor} {...props} />;
}
