import { MinLen, MaxLen } from "encore.dev/validate";

export interface CreateToolRequestSchema {
  name: string & (MinLen<3> & MaxLen<100>);
  description: string & MaxLen<500>;
  inputSchema: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
  implementationPath: string;
  annotations?: Record<string, any>;
}
