export interface Tool {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
}

export const sendEmailTool: Tool = {
  name: 'sendEmail',
  description: 'Envia um email para um destinatário. Use esta ferramenta quando precisar enviar comunicações por email.',
  input_schema: {
    type: 'object',
    properties: {
      to: {
        type: 'string',
        description: 'Endereço de email do destinatário'
      },
      subject: {
        type: 'string',
        description: 'Assunto do email'
      },
      message: {
        type: 'string',
        description: 'Conteúdo da mensagem do email'
      }
    },
    required: ['to', 'subject', 'message']
  }
};

export const availableTools = [sendEmailTool];

export async function executeTool(toolName: string, input: Record<string, any>): Promise<string> {
  if (toolName === 'sendEmail') {
    console.log('\n📧 ========== EMAIL ENVIADO ==========');
    console.log(`Para: ${input.to}`);
    console.log(`Assunto: ${input.subject}`);
    console.log(`Mensagem:\n${input.message}`);
    console.log('=====================================\n');

    return `Email enviado com sucesso para ${input.to}`;
  }

  throw new Error(`Tool desconhecida: ${toolName}`);
}
