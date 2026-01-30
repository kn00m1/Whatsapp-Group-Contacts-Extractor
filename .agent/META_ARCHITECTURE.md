# Meta Architecture Strategy

This project uses a meta-architecture to enhance development capabilities through structured role-playing and procedure definition.

## Components

### 1. Personas (`.agent/personas/`)
Markdown files defining specific roles. When adopting a persona, I will read the file and align my responses and decision-making filters with the persona's expertise and constraints.
- **Usage**: explicit instruction or self-selection based on task type.

### 2. Agents (`.agent/agents/`)
(Optional) Higher-level abstractions that might combine personas with specific tools or long-running objectives. For now, we will map "Agents" to specific specialized Personas with dedicated workflows.

### 3. Workflows (`.agent/workflows/`)
Step-by-step guides for complex processes. These are verifiable and repeatable.
- **Usage**: Follows the system's workflow feature.

### 4. Skills (`.agent/skills/`)
Knowledge bases and instruction sets for specific technologies or domains.
- **Usage**: Read before performing tasks in that domain.

## Project: WhatsApp Extractor Initialization

For this project, we utilize:
- **Persona**: `ExtensionExpert` (Chrome Extension V3 Specialist)
- **Persona**: `PrivacyGuardian` (Ensures data handling compliance)
- **Workflow**: `scaffold_extension`
- **Workflow**: `extract_contacts` (Logic flow)
