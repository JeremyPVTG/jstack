# Proof of the change

What inspectable proof the Verify stage returns, by kind of change. Whatever the kind, the Report stage publishes the proof and links it.

- **UI:** run the changed app locally or in an authorized preview/test environment. Capture screenshots for static visual changes and a short screen recording for interactions, showing the starting state, user action and result. For a form-to-toast change, submit through the form and capture the toast; check the response or saved state too, since a toast alone does not prove the operation succeeded.
- **HTML deliverable:** open and exercise the actual HTML, then return it with the observed result. A recreated mockup or explanatory HTML page is not proof that another app works.
- **Nonvisual change:** return the executed command or request, its output and the check against the expected result. Use the artifact appropriate to the change rather than inventing a UI, and publish and link it as the Report stage requires.

Inspect the captured proof before handing it over. Record its tested revision, environment and steps, keep it after cleanup, and label any mocked boundary. If recording is unavailable, disclose that gap and provide ordered screenshots with the executed steps; mark any behaviour you could not observe INCONCLUSIVE.
