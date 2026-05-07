# Copilot Instructions for vibe-coding

This repository is a testing and experimentation workspace for Claude AI capabilities, with a focus on agent teams, skills, agents, and LLM harnessing patterns. Below are guidelines to help future Copilot sessions work effectively here.

## Repository Structure

```
vibe-coding/
├── vibe/                         # Main testing ground for agent teams and skills
│   ├── README.md                 # High-level prompts and Q&A (legacy format, see CONVENTIONS below)
│   ├── docs/                     # Reference documentation
│   │   ├── agent-teams-reference.md   # Configuration, setup, architecture
│   │   └── agent-teams-patterns.md    # Real-world use cases and patterns
│   └── vibe-tests/               # Concrete test implementations
│       ├── agents/               # Agent team experiments
│       ├── skills/               # Skill implementations and tests
│       ├── workflow/             # Workflow definitions
│       └── import/               # Import testing
├── projects/                     # Full project implementations
│   ├── neuralflow/               # Example full-stack app (Express backend + frontend)
│   └── test-*/                   # Various test projects
├── docs/specs/                   # Design specifications (e.g., calculator-service-design.md)
├── .claude/                      # Claude Code configuration
│   ├── settings.json             # Environment variables and plugin configuration
│   ├── agents/                   # Agent definitions
│   ├── skills/                   # Skill definitions
│   └── agent-memory/             # Persistent memory for agents
└── vibe/README.md                # Working notes and prompt examples
```

## Build, Test, and Lint

### NeuralFlow Project (Node.js/Express)

Located in `projects/neuralflow/`, this is the primary runnable example:

```bash
# Start the server
cd projects/neuralflow
npm install          # if not already installed
npm start            # runs node src/server.js on port 3000

# Server endpoints
GET  /api/features   # returns 3 AI features
GET  /api/pricing    # returns 3 tier objects
POST /api/contact    # accepts {name, email, message}

# View landing page
# Open http://localhost:3000 in browser
```

### No Global Test Suite

This repository doesn't have a centralized test runner. Individual projects define their own testing approach. Projects under `vibe-tests/` are exploration-focused and don't require formal tests.

## High-Level Architecture

### Agent Teams System

The repository explores Claude's **agent teams** feature—a capability that allows multiple Claude instances to work in parallel on the same task, with teammates messaging each other and self-coordinating.

**Key Concepts:**
- **Team Lead**: Main Claude session that creates the team and coordinates work
- **Teammates**: Separate Claude Code instances with full context windows, working independently
- **Shared Task List**: Teammates claim and update task status
- **Direct Messaging**: Teammates message each other without going through the lead

**Contrast with Subagents:**
- Subagents: Report back to caller only; best for focused, result-only tasks
- Agent Teams: Fully independent sessions; best for parallel work requiring discussion/coordination

See `vibe/docs/agent-teams-reference.md` for detailed configuration and architecture.

### Skills System

Skills are reusable prompt-based capabilities that Claude can invoke. They're stored in `.claude/skills/` and accessed via the Skill tool.

**Key Questions Answered:**
- Q: Can a Skill call another Skill? A: Yes (see `vibe-tests/skills/skill-call-other-skill-to-roll-dice/SKILL.md`)
- Q: Can a Skill run an Agent? A: Yes—a Skill is just a prompt that can instruct Claude to use the Agent tool
- Q: Can an Agent call a Skill? A: Yes, if the agent has access to all tools (e.g., general-purpose agents)

### Workflow and Configuration

The `.claude/settings.json` file enables experimental features:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "enabledPlugins": {
    "superpowers@superpowers-marketplace": true,
    "superpowers-lab@superpowers-marketplace": true,
    "context-mode@context-mode": true,
    "claude-mem@thedotmack": true,
    "frontend-design@claude-code-plugins": true
  }
}
```

Note: Some settings are in `.claude/settings.local.json` (not committed).

## Key Conventions

### CLAUDE.md Files

Some directories contain `CLAUDE.md` files that define Claude workflows for that directory. These are custom instructions that tell Claude how to approach tasks in that context. If you're working in a directory with a `CLAUDE.md`, read it first to understand the expected approach.

### AGENTS.md Files

These define agent team configurations and prompts for running parallel work. They typically include:
- Team name and composition
- Teammate roles and responsibilities
- Communication protocol (how teammates message each other)
- Final deliverables

Example structure:
```yaml
team: my-team
teammates:
  - role: Researcher
    model: sonnet
    task: Research and report findings
  - role: Implementer
    model: sonnet
    task: Implement based on research
```

### SKILL.md Files

Skill files document what a skill does and any special requirements. Found in `.claude/skills/` and `vibe-tests/skills/`.

### Documentation Format

- **agent-teams-reference.md**: Architecture, configuration options, CLI flags, permissions
- **agent-teams-patterns.md**: Real-world use cases, recommended team structures, common pitfalls
- **project READMEs**: How to run and what the project demonstrates
- **Design specs** in `docs/specs/`: Requirements, architecture, components for planned projects

### Project Organization

- **Test projects** go in `vibe-tests/` (for exploring Claude features)
- **Production-like projects** go in `projects/` (like neuralflow)
- **Design specifications** go in `docs/specs/`
- Each project should have a README explaining what it demonstrates

## Important Notes

### Agent Teams Environment

To use agent teams, ensure `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is set. This is already configured in `.claude/settings.json`, so it should be active by default in this repository.

### Italian Language Content

Some documentation and prompt examples contain Italian text (mostly in `vibe/README.md`). These are working notes and experimental prompts—treat them as context for understanding what has been tested before.

### Exploring Before Implementing

The repository README recommends: "Before I start, spin up an explore subagent to research the TBD. I want a complete picture of how it works before writing code."

When working on new features or investigating complex parts of the system, use explore agents to gather a complete picture first.

## Common Tasks

### Create a New Agent Team

1. Create a new directory in `vibe-tests/agents/` or `projects/`
2. Create an `AGENTS.md` file defining the team composition
3. Run the agent team prompt from the AGENTS.md
4. Document results in the project directory

### Create a New Skill

1. Create a new directory in `.claude/skills/{skill-name}/`
2. Create a `SKILL.md` file documenting the skill
3. Test the skill by invoking it from a prompt
4. Add test cases in `vibe-tests/skills/{skill-name}/` if needed

### Test a New Project

1. Create project directory under `projects/`
2. Add a design spec in `docs/specs/` if appropriate
3. Create a `README.md` in the project explaining what it does
4. If it has a runnable component, document the build and run commands

### Run NeuralFlow Locally

```bash
cd projects/neuralflow
npm install
npm start
# Visit http://localhost:3000
```

## Debugging Tips

- Check `.claude/settings.json` if agent teams features don't seem to work
- If a skill isn't found, verify it's in `.claude/skills/{skill-name}/`
- Review the corresponding `.md` file (CLAUDE.md, AGENTS.md, SKILL.md) for any special setup
- Agent team communication is tracked in the shared task list—check there for status
- Use `explore` agents to thoroughly investigate complex systems before making changes
