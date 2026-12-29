import { describe, expect, it } from 'bun:test'
import { cli } from '../src'

async function unknownOptionMessage(flags: string[]): Promise<string> {
  const app = cli('buddy')
  app
    .command('about', 'About')
    .option('--verbose', 'Verbose output')
    .action(() => {})

  try {
    await app.parse(['node', 'buddy', 'about', ...flags], { run: true })
  }
  catch (error: any) {
    return String(error.message).split('\n')[0]
  }
  throw new Error(`expected ${flags.join(' ')} to be rejected`)
}

describe('unknown option errors name the flag as typed', () => {
  it('keeps the dashes of a kebab-case flag', async () => {
    expect(await unknownOptionMessage(['--dry-run'])).toBe('Unknown option `--dry-run`')
  })

  it('keeps the no- prefix of a negated flag', async () => {
    expect(await unknownOptionMessage(['--no-such-flag'])).toBe('Unknown option `--no-such-flag`')
  })

  it('drops only the value of a --flag=value token', async () => {
    expect(await unknownOptionMessage(['--foo-bar=1'])).toBe('Unknown option `--foo-bar`')
  })

  it('keeps the dotted part of a nested flag', async () => {
    expect(await unknownOptionMessage(['--env.FOO'])).toBe('Unknown option `--env.FOO`')
  })

  it('reports the first unknown flag as typed when several are given', async () => {
    expect(await unknownOptionMessage(['--verbose', '--bad-flag'])).toBe('Unknown option `--bad-flag`')
  })

  it('still reports unknown short flags', async () => {
    expect(await unknownOptionMessage(['-x'])).toBe('Unknown option `-x`')
  })
})
