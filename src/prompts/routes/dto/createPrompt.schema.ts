import { MaxLen, MinLen } from "encore.dev/validate";

export interface CreatePromptRequestSchema {
  name: string & (MinLen<3> & MaxLen<100>);
  description?: string & MaxLen<500>;
  template_content: string & (MinLen<3> & MaxLen<1000>);
  arguments_schema?: string & MaxLen<1000>;
}
