import CourseBrowser from './CourseBrowser.jsx'

function LearnerLayout({ courses }) {
  return (
    <section aria-labelledby="learner-heading">
      <h2 id="learner-heading">Learner layout</h2>
      <CourseBrowser courses={courses} />
    </section>
  )
}

export default LearnerLayout
