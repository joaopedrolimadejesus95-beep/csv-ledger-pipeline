# csv-ledger-pipeline

Pipeline assíncrono de processamento de transações financeiras em CSV, construído em **TypeScript** com validação estrita via **Zod**, desacoplado para integração futura com serviços da **AWS** (S3, SQS, DLQ e Lambda).

---

## 🎯 Objetivo do Projeto

Validar e processar arquivos CSV de transações (`CREDIT` / `DEBIT`), separando registros válidos de linhas corrompidas e gerando um resumo financeiro (total de entradas, saídas e saldo líquido).

O projeto está sendo construído em etapas: primeiro o núcleo local em TypeScript com arquitetura limpa (Adapter Pattern), depois a simulação em nuvem local (LocalStack) e, por fim, o deploy na AWS.

---

## 🧱 Stack Atual

- **Linguagem:** TypeScript
- **Runtime:** Node.js (executado localmente com `tsx`)
- **Validação de dados:** Zod
- **Arquitetura alvo (próximos passos):** Amazon S3, Amazon SQS (com Dead Letter Queue) e AWS Lambda

---

## 📂 Estrutura de Pastas

```text
csv-ledger-pipeline/
├── data/
│   └── transacoes.csv      # Arquivo CSV de exemplo para testes locais
├── src/
│   ├── schema.ts           # Contrato Zod e tipagem inferida (Transaction)
│   ├── processor.ts        # Motor de leitura, validação e cálculo do balanço
│   ├── storage.ts          # Interface StorageProvider e LocalStorageProvider (Adapter)
│   └── index.ts            # Ponto de entrada que orquestra o pipeline local
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
