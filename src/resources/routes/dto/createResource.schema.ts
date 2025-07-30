import { MinLen, MaxLen } from "encore.dev/validate";

export interface CreateResourceRequestSchema {
  uri: string & (MinLen<3> & MaxLen<100>);
  name: string & (MinLen<3> & MaxLen<100>);
  description?: string & MaxLen<500>;
  mime_type: string & (MinLen<3> & MaxLen<100>);
  content_source_config?: string & MaxLen<1000>;
}
