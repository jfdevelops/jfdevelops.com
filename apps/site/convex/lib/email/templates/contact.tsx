import type { ContactSubmission } from '../../contact-fields'
import {
  Body,
  Container,
  Divider,
  Footer,
  Head,
  Logo,
  Preview,
  Root,
  Text,
  Theme,
} from '../components'
import { renderTemplate } from '../utils/renderer'
import { createSubject } from '../utils/subject'

export const createContactSubject = createSubject({
  props: { topic: '', name: '' },
  render: ({ topic, name }) => '[JF Develops] ' + topic + ' inquiry from ' + name,
})

export const contactEmail = renderTemplate(ContactEmail)

function ContactEmail({ name, email, projectType, message, workflow }: ContactSubmission) {
  return (
    <Root lang="en">
      <Head />
      <Preview>
        {createContactSubject({ name, topic: projectType ?? 'Workflow Assessment' })}
      </Preview>
      <Theme>
        <Body>
          <Container>
            <Logo />
            <Text>
              <strong>Name</strong> {name}
            </Text>
            <Text>
              <strong>Email</strong> {email}
            </Text>
            {workflow ? (
              <>
                <Text>
                  <strong>Business type</strong> {workflow.businessType}
                </Text>
                {workflow.software ? (
                  <Text>
                    <strong>Current software</strong> {workflow.software}
                  </Text>
                ) : null}
                {workflow.weeklyHours !== undefined ? (
                  <Text>
                    <strong>Estimated hours per week</strong> {workflow.weeklyHours}
                  </Text>
                ) : null}
              </>
            ) : (
              <Text>
                <strong>Project type</strong> {projectType}
              </Text>
            )}
            <Divider />
            <Text className="mb-2 font-semibold">{workflow ? 'Tasks to review' : 'Message'}</Text>
            <Text className="whitespace-pre-wrap">{message}</Text>
            <Divider />
            <Footer>Sent from the JF Develops contact form.</Footer>
          </Container>
        </Body>
      </Theme>
    </Root>
  )
}
