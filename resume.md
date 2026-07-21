# Prathamesh Anvekar

[github.com/prathamanvekar](https://github.com/prathamanvekar) | [linkedin.com/in/prathamanvekar](https://linkedin.com/in/prathamanvekar) | anvekarprathamesh13@gmail.com | +91-9284398040

## Education

**Vishwakarma Institute of Technology, Pune** — 2023 - 2027 B.Tech - Electronics and Telecommunication Engineering | CGPA: 8.98

## Work Experience

**Qriocity** — Jan 2026 - Mar 2026 _Machine Learning Intern_

- Deployed inference APIs with FastAPI and integrated them with React frontends for production use.
- Replaced a pretrained baseline with a custom-built U-Net for brain tumor segmentation, raising model accuracy from 89% to 98%.
- Built a HoVerNet + Graph Neural Network pipeline for breast cancer tumor segmentation and size estimation, reaching 91% accuracy over CNN/RNN/ResNet baselines with sub-2-second GPU-accelerated inference.
- Trained CNN, BiLSTM, GAN, and Transformer-based models across imaging and time-series tasks, working with 20GB+ of data while maintaining 85%+ accuracy.

## Projects

### Ergen — 2026

_Static Analysis Tooling | Go, go/ast_ | [GitHub](https://github.com/prathamanvekar/ergen)

- Built a Go CLI that resolves the enclosing function via go/ast and generates context-correct error-handling code, running end-to-end in 6.75ms (0.45ms for core AST resolution).
- Unlike static snippets, dynamically resolves project-specific rules: custom type aliases, package-level zero-values, and a first-match-wins config system for per-project templates.
- Validated correctness against a 50+ function corpus of real Go stdlib, Gin, and Cobra code, reaching a 96% compiler- and golden-file-verified match rate, backed by an in-memory guard that aborts safely on AST corruption.

### Kernel Sandbox Engine — 2026

_Systems Programming | C, libseccomp_ | [GitHub](https://github.com/prathamanvekar/kernel-sandbox)

- Built a user-space sandboxing engine enforcing fine-grained syscall restrictions via seccomp-BPF filters, executed through a secure fork/exec pipeline with kernel-level enforcement.
- Designed policy-driven syscall filters restricting file access, networking, and process creation, letting teams safely test untrusted or unverified code paths in a CI/CD pipeline before it ever touches production kernel space.
- Added syscall auditing and logging for runtime violation tracing.

### Aegis — 2026

_Secure LLM Proxy | FastAPI, Quantization, RAG_ | [GitHub](https://github.com/prathamanvekar/aegis)

- Architected a security-first LLM gateway using FastAPI middleware to sanitize PII, validate input, and mitigate prompt injection and jailbreak attacks.
- Built a multi-stage threat detection pipeline combining regex filters and ML classifiers to secure RAG workflows, with a React and Tailwind dashboard for real-time security telemetry.
- Integrated Google Gemma 3 with 4-bit quantization (BitsAndBytes) and LoRA adapters for efficient local inference with a reduced memory footprint.

## Technical Skills

- **Programming:** Go, C, C++, Python, Java, JavaScript
- **Backend & Frameworks:** FastAPI, Node.js, Express.js, ReactJS
- **Databases:** PostgreSQL, Turso, MongoDB, MySQL
- **Tools & DevOps:** Git, GitHub, Shell Scripting, Docker, AWS S3
- **AI/ML:** PyTorch, TensorFlow, Hugging Face, Quantization, RAG, Fine-Tuning

## Achievements

- **Top 150 – Amazon ML Challenge 2025:** Ranked among top 150 out of 80,000+ participants nationwide in a competitive machine learning challenge.
- **Top 4 – WOW Verse Hackathon (Google GDG Sponsored) 2025:** Selected among top 4 teams and invited to present the solution to Google Developers through the GDG program.
- **Perfect Score – FamPay CTF 2026:** Solved 6/6 challenges for 1850/1850 points.
- **IBM Full Stack Developer Certificate:** Professional certificate comprising 15 course certificates.

## Relevant Coursework

Data Structures and Algorithms, Operating Systems, Computer Networks, Database Management Systems, Object-Oriented Programming, Data Science