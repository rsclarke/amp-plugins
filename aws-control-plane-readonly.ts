import type { PluginAIAskResult, PluginAPI } from '@ampcode/plugin'

type AwsOperation = {
	service?: string
	operation?: string
}

type CommandClassification =
	| { result: 'allow'; reason: string }
	| { result: 'reject'; reason: string }
	| { result: 'prompt'; reason: string }

const writeOperationPrefixes = [
	'abort',
	'accept',
	'activate',
	'add',
	'admin',
	'advertise',
	'allocate',
	'allow',
	'amend',
	'apply',
	'approve',
	'archive',
	'associate',
	'assign',
	'attach',
	'authorize',
	'backtrack',
	'batch-delete',
	'batch-execute',
	'batch-update',
	'batch-write',
	'begin',
	'build',
	'bundle',
	'cancel',
	'change',
	'claim',
	'clear',
	'clone',
	'close',
	'commit',
	'complete',
	'compose',
	'configure',
	'confirm',
	'connect',
	'continue',
	'copy',
	'create',
	'deactivate',
	'deauthorize',
	'decline',
	'decrease',
	'delete',
	'deliver',
	'deny',
	'deregister',
	'define',
	'disable',
	'disassociate',
	'discard',
	'disconnect',
	'dispose',
	'dissociate',
	'distribute',
	'detach',
	'deploy',
	'deprecate',
	'deprovision',
	'drain',
	'enable',
	'end',
	'enter',
	'evict',
	'exchange',
	'execute',
	'exit',
	'expire',
	'export',
	'extend',
	'failover',
	'import',
	'grant',
	'group',
	'increase',
	'index',
	'ingest',
	'initialize',
	'initiate',
	'insert',
	'install',
	'instantiate',
	'invalidate',
	'invite',
	'invoke',
	'issue',
	'join',
	'label',
	'launch',
	'leave',
	'lock',
	'logout',
	'manage',
	'mark',
	'merge',
	'migrate',
	'modify',
	'monitor',
	'move',
	'notify',
	'open',
	'opt',
	'override',
	'pause',
	'peer',
	'populate',
	'prepare',
	'promote',
	'provide',
	'provision',
	'publish',
	'purchase',
	'purge',
	'put',
	'push',
	'reboot',
	'rebalance',
	'rebuild',
	'recall',
	'record',
	'redact',
	'redrive',
	'refresh',
	'regenerate',
	'reimport',
	'reject',
	'release',
	'reload',
	'rename',
	'renew',
	'reorder',
	'replace',
	'replicate',
	'report',
	'request',
	'resend',
	'reserve',
	'register',
	'remove',
	'reset',
	'resize',
	'respond',
	'restart',
	'restore',
	'resume',
	'resync',
	'retire',
	'retry',
	'return',
	'revoke',
	'rollback',
	'rotate',
	'run',
	'save',
	'schedule',
	'send',
	'set',
	'setup',
	'share',
	'shutdown',
	'signal',
	'skip',
	'split',
	'start',
	'stop',
	'submit',
	'subscribe',
	'suspend',
	'swap',
	'switchover',
	'synchronize',
	'sync',
	'tag',
	'take',
	'terminate',
	'transfer',
	'unarchive',
	'unassign',
	'undeploy',
	'undeprecate',
	'ungroup',
	'unlabel',
	'unlink',
	'unlock',
	'unmonitor',
	'unpeer',
	'unregister',
	'unshare',
	'unsubscribe',
	'upgrade',
	'untag',
	'update',
	'upload',
	'vote',
	'withdraw',
	'write',
]

// Mixed/read-like verbs such as check, validate, search, lookup, query, scan,
// detect, analyze, compare, estimate, simulate, retrieve, and translate are
// intentionally not included above. Some are data-plane reads handled by
// dataPlaneOperationsByService, while the rest require user confirmation.

const dataPlaneOperationsByService: Record<string, Set<string>> = {
	appconfig: new Set(['get-configuration', 'get-hosted-configuration-version']),
	appconfigdata: new Set(['get-latest-configuration']),
	athena: new Set(['get-calculation-execution-code', 'get-query-results', 'get-query-runtime-statistics']),
	'bedrock-agent-runtime': new Set(['get-agent-memory', 'get-invocation-step', 'get-session']),
	'bedrock-runtime': new Set(['get-async-invoke']),
	'chime-sdk-messaging': new Set(['get-channel-message', 'get-channel-message-status']),
	cloudwatch: new Set(['get-insight-rule-report', 'get-metric-data', 'get-metric-statistics', 'get-metric-widget-image']),
	codeartifact: new Set(['get-authorization-token', 'get-package-version-asset', 'get-package-version-readme']),
	codecommit: new Set([
		'get-blob',
		'get-comment',
		'get-comment-reactions',
		'get-comments-for-compared-commit',
		'get-comments-for-pull-request',
		'get-commit',
		'get-differences',
		'get-file',
		'get-folder',
		'get-merge-commit',
		'get-merge-conflicts',
		'get-pull-request',
	]),
	connectparticipant: new Set(['get-attachment', 'get-authentication-url', 'get-transcript']),
	dynamodb: new Set(['batch-get-item', 'get-item', 'query', 'scan', 'transact-get-items']),
	ecr: new Set(['batch-get-image', 'get-authorization-token', 'get-download-url-for-layer']),
	'ecr-public': new Set(['get-authorization-token']),
	glacier: new Set(['get-job-output']),
	'iot-data': new Set(['get-retained-message', 'get-thing-shadow']),
	kinesis: new Set(['get-records', 'get-shard-iterator']),
	'kinesis-video-archived-media': new Set([
		'get-clip',
		'get-dash-streaming-session-url',
		'get-hls-streaming-session-url',
		'get-images',
		'get-media-for-fragment-list',
	]),
	'kinesis-video-media': new Set(['get-media']),
	lambda: new Set(['invoke']),
	'lex-runtime': new Set(['get-session']),
	'lexv2-runtime': new Set(['get-session']),
	location: new Set([
		'get-device-position',
		'get-device-position-history',
		'get-map-glyphs',
		'get-map-sprites',
		'get-map-style-descriptor',
		'get-map-tile',
		'get-place',
	]),
	logs: new Set([
		'filter-log-events',
		'get-log-events',
		'get-log-fields',
		'get-log-group-fields',
		'get-log-object',
		'get-log-record',
		'get-query-results',
		'get-scheduled-query-history',
		'start-query',
	]),
	'mediastore-data': new Set(['get-object']),
	'medical-imaging': new Set(['get-image-frame', 'get-image-set', 'get-image-set-metadata']),
	qbusiness: new Set(['get-document-content', 'get-media']),
	rekognition: new Set([
		'get-celebrity-recognition',
		'get-content-moderation',
		'get-face-detection',
		'get-face-liveness-session-results',
		'get-face-search',
		'get-label-detection',
		'get-media-analysis-job',
		'get-person-tracking',
		'get-segment-detection',
		'get-text-detection',
	]),
	rum: new Set(['get-app-monitor-data']),
	s3api: new Set([
		'get-object',
		'get-object-acl',
		'get-object-attributes',
		'get-object-legal-hold',
		'get-object-retention',
		'get-object-tagging',
		'get-object-torrent',
		'head-object',
		'list-objects',
		'list-objects-v2',
		'select-object-content',
	]),
	s3control: new Set(['get-data-access']),
	secretsmanager: new Set(['batch-get-secret-value', 'get-secret-value']),
	sqs: new Set(['receive-message']),
	ssm: new Set([
		'get-access-token',
		'get-command-invocation',
		'get-inventory',
		'get-inventory-schema',
		'get-ops-item',
		'get-ops-summary',
		'get-parameter',
		'get-parameter-history',
		'get-parameters',
		'get-parameters-by-path',
	]),
	textract: new Set([
		'get-document-analysis',
		'get-document-text-detection',
		'get-expense-analysis',
		'get-lending-analysis',
		'get-lending-analysis-summary',
	]),
	transcribe: new Set(['get-call-analytics-job', 'get-medical-scribe-job', 'get-medical-transcription-job', 'get-transcription-job']),
	xray: new Set([
		'get-insight',
		'get-insight-events',
		'get-insight-impact-graph',
		'get-insight-summaries',
		'get-retrieved-traces-graph',
		'get-service-graph',
		'get-time-series-service-statistics',
		'get-trace-graph',
		'get-trace-summaries',
	]),
}

function classifyAwsOperation({ service, operation }: AwsOperation): CommandClassification {
	if (!service) {
		return { result: 'prompt', reason: 'Could not identify the AWS service and operation.' }
	}

	if (service === 'help' || service === '--version') {
		return { result: 'allow', reason: `aws ${service} is local CLI help/version output.` }
	}

	if (service === 'configure') {
		return { result: 'prompt', reason: 'aws configure can change local AWS CLI configuration.' }
	}

	if (!operation) {
		return { result: 'prompt', reason: `Could not identify the AWS operation for service ${service}.` }
	}

	if (service === 's3') {
		return { result: 'reject', reason: 'aws s3 commands operate on S3 object data rather than control-plane metadata.' }
	}

	if (writeOperationPrefixes.some((prefix) => operation === prefix || operation.startsWith(`${prefix}-`))) {
		return { result: 'reject', reason: `aws ${service} ${operation} looks like a write or mutation operation.` }
	}

	if (dataPlaneOperationsByService[service]?.has(operation)) {
		return { result: 'reject', reason: `aws ${service} ${operation} is a known data-plane read or data-access operation.` }
	}

	if (operation.startsWith('list-') || operation.startsWith('describe-') || operation.startsWith('get-')) {
		return { result: 'allow', reason: `aws ${service} ${operation} looks like a control-plane read operation.` }
	}

	return { result: 'prompt', reason: `aws ${service} ${operation} is not covered by the deterministic classifier.` }
}

function classifyAwsOperations(operations: AwsOperation[]): CommandClassification {
	if (operations.length === 0) {
		return { result: 'prompt', reason: 'Detected AWS CLI text, but could not extract any AWS CLI invocations.' }
	}

	const classifications = operations.map(classifyAwsOperation)
	const rejectClassification = classifications.find((classification) => classification.result === 'reject')
	if (rejectClassification) {
		return rejectClassification
	}

	const promptClassification = classifications.find((classification) => classification.result === 'prompt')
	if (promptClassification) {
		return promptClassification
	}

	return { result: 'allow', reason: 'Every AWS CLI invocation matched an obvious control-plane read operation.' }
}

/**
 * Plugin that guards AWS CLI calls so Amp only runs control-plane read-only
 * operations without confirmation.
 *
 * Control-plane reads include service/configuration inspection commands such as
 * list-*, describe-*, and appropriate control-plane get-* operations. The plugin
 * deterministically allows obvious reads, rejects writes and known data-plane
 * or data-access operations, and prompts before anything it cannot classify.
 */
export default function (amp: PluginAPI) {
	const awsInvocationPattern = /(?:^|[\s;&|(){}!`])(?:(?:\S+\/)?aws|"(?:[^"]*\/)?aws"|'(?:[^']*\/)?aws')(?=\s|$)/i
	const shellValue = /(?:"[^"]*"|'[^']*'|\S+)/
	const awsGlobalOptionWithValue = new RegExp(`--(?:ca-bundle|cli-binary-format|cli-connect-timeout|cli-read-timeout|color|endpoint-url|output|profile|query|region)(?:=${shellValue.source}|\\s+${shellValue.source})`)
	const awsGlobalFlag = /--(?:debug|no-cli-pager|no-paginate|no-sign-request|no-verify-ssl)/
	const awsGlobalOptions = new RegExp(`(?:(?:${awsGlobalOptionWithValue.source}|${awsGlobalFlag.source})\\s+)*`)
	const awsOperationToken = /[a-z0-9][a-z0-9-]*/
	const awsOperationPattern = new RegExp(`${awsInvocationPattern.source}\\s+${awsGlobalOptions.source}(?<service>help|--version|configure|${awsOperationToken.source})(?:\\s+(?<operation>${awsOperationToken.source}))?(?=\\s|$)`, 'gi')

	function extractAwsOperations(command: string): AwsOperation[] {
		const operations: AwsOperation[] = []

		for (const match of command.matchAll(awsOperationPattern)) {
			operations.push({ service: match.groups?.service?.toLowerCase(), operation: match.groups?.operation?.toLowerCase() })
		}

		return operations
	}

	amp.on('tool.call', async (event, ctx) => {
		const shellCommand = amp.helpers.shellCommandFromToolCall(event)
		if (!shellCommand?.command) {
			return { action: 'allow' }
		}

		const command = shellCommand.command

		if (!awsInvocationPattern.test(command)) {
			return { action: 'allow' }
		}

		const deterministicClassification = classifyAwsOperations(extractAwsOperations(command))

		if (deterministicClassification.result === 'allow') {
			return { action: 'allow' }
		}

		if (deterministicClassification.result === 'reject') {
			return {
				action: 'reject-and-continue',
				message: `Rejected AWS command outside the control-plane read-only scope: ${command}\n\nReason: ${deterministicClassification.reason}`,
			}
		}

		async function rejectWithFeedback(rejectionReason: string) {
			const feedback = ((await ctx.ui.input({
				title: 'Feedback for rejected AWS command',
				helpText: 'This feedback will be returned to the agent so it can choose a safer command.',
				submitButtonText: 'Reject',
			})) ?? '').trim() || 'none given'

			return {
				action: 'reject-and-continue' as const,
				message: `${rejectionReason}: ${command}\n\nUser feedback: ${feedback}`,
			}
		}

		async function promptForDeterministicDecision(title: string, details: string, rejectionReason: string) {
			const decision = await ctx.ui.select({
				title,
				message: `${command}\n\n${details}\n\nWhat do you want to do?`,
				options: ['Allow', 'Ask AI', 'Reject'],
			})

			if (decision === 'Allow') {
				return { action: 'allow' as const }
			}

			if (decision === 'Ask AI') {
				return { action: 'ask-ai' as const }
			}

			return rejectWithFeedback(rejectionReason)
		}

		async function promptForAiDecision(title: string, details: string, rejectionReason: string) {
			const decision = await ctx.ui.select({
				title,
				message: `${command}\n\n${details}\n\nWhat do you want to do?`,
				options: ['Allow', 'Reject'],
			})

			if (decision === 'Allow') {
				return { action: 'allow' as const }
			}

			return rejectWithFeedback(rejectionReason)
		}

		if (deterministicClassification.result === 'prompt') {
			const decision = await promptForDeterministicDecision(
				'AWS command needs confirmation',
				`Classification: prompt\nReason: ${deterministicClassification.reason}`,
				'User rejected AWS command that was not clearly control-plane read-only',
			)

			if (decision.action !== 'ask-ai') {
				return decision
			}
		}

		const aiResponse: PluginAIAskResult = await ctx.ai.ask(
			`Is every AWS CLI invocation in this shell command a control-plane read-only operation?\n\nA deterministic classifier could not decide: ${deterministicClassification.reason}\n\nAnswer yes only when every aws command is limited to reading AWS control-plane metadata or configuration, such as list-*, describe-*, and control-plane get-* operations.\n\nAnswer no for any command that can create, update, delete, modify, start, stop, reboot, run, terminate, attach, detach, authorize, revoke, tag, untag, invoke, publish, send, put, copy, move, sync, or otherwise change AWS state.\n\nAnswer no for data-plane reads or data transfer, even if the operation name starts with get, list, describe, or query. Examples include s3 cp, s3 sync, s3api get-object, dynamodb get-item/query/scan, secretsmanager get-secret-value, logs get-log-events/filter-log-events, cloudwatch get-metric-data, kinesis get-records, sqs receive-message, ecr get-download-url-for-layer, and lambda invoke.\n\nIf the command contains multiple aws invocations, answer yes only if all of them are control-plane read-only. If unsure, answer uncertain.\n\nCommand: ${command}`,
		)

		if (aiResponse.result === 'yes') {
			return { action: 'allow' }
		}

		return promptForAiDecision(
			'AWS command is not clearly control-plane read-only',
			`Classification: ${aiResponse.result}\nReason: ${aiResponse.reason}`,
			'User rejected AWS command that was not clearly control-plane read-only',
		)
	})
}
