import { RcmMatrixPage } from './RcmMatrixPage';
import { itgcMatrixDescriptor } from './itgc-matrix-descriptor';

interface RCMITGCPageProps {
  embedded?: boolean;
  filterBpmId?: string;
  workingYearOverride?: string;
}

export function RCMITGCPage(props: RCMITGCPageProps) {
  return <RcmMatrixPage descriptor={itgcMatrixDescriptor} {...props} />;
}
