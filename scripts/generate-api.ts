/**
 * API 自动生成脚本
 * 根据装饰器信息自动生成 renderer 端的 API
 */

import * as fs from 'fs'
import * as path from 'path'

interface HandlerMetadata {
  channel: string
  methodName: string
  controllerName: string
  operation?: string
  type?: 'invoke' | 'send' | 'on'
  params: string[]
  returnType: string
}

interface ControllerInfo {
  name: string
  handlers: HandlerMetadata[]
  imports: Set<string>
}

/**
 * 解析控制器文件,提取装饰器信息
 */
function parseControllerFile(filePath: string): ControllerInfo | null {
  const content = fs.readFileSync(filePath, 'utf-8')
  
  // 提取控制器名称
  const controllerMatch = content.match(/@IpcController\([^)]*\)\s*export class (\w+)/)
  if (!controllerMatch) return null
  
  const controllerName = controllerMatch[1]
  const handlers: HandlerMetadata[] = []
  const imports = new Set<string>()
  
  // 提取类型导入
  const importMatches = content.matchAll(/import\s+(?:type\s+)?{([^}]+)}\s+from\s+['"]@shared\/types['"]/g)
  for (const match of importMatches) {
    const types = match[1].split(',').map(t => t.trim())
    types.forEach(t => imports.add(t))
  }
  
  // 提取所有 IpcHandler - 更新为新的装饰器格式(不再使用 IPC_CHANNELS)
  const handlerRegex = /@IpcHandler\(\s*\{[^}]*\}\s*\)\s*async\s+(\w+)\s*\([^)]*\)\s*(?::\s*Promise<([^>]+)>)?/g
  let match
  
  while ((match = handlerRegex.exec(content)) !== null) {
    const methodName = match[1]
    const returnType = match[2] || 'any'
    
    // 自动生成 channel: 将方法名转为 kebab-case
    const channel = methodName
      .replace(/^([A-Z])/, (m: string) => m.toLowerCase())
      .replace(/([A-Z])/g, (m: string) => '-' + m.toLowerCase())
    
    // 提取方法参数
    const methodSignature = extractMethodSignature(content, match.index)
    const params = extractParameters(methodSignature)
    
    // 提取 IPC 类型
    const ipcType = extractIpcType(content, match.index)
    
    handlers.push({
      channel,
      methodName,
      controllerName,
      operation: extractOperation(content, match.index),
      type: ipcType,
      params,
      returnType
    })
  }
  
  return { name: controllerName, handlers, imports }
}

/**
 * 提取方法完整签名
 */
function extractMethodSignature(content: string, decoratorIndex: number): string {
  const methodStart = content.indexOf('async', decoratorIndex)
  // 查找方法体的开始位置(第一个独立的左大括号)
  let braceCount = 0
  let inParens = 0
  let methodEnd = methodStart
  
  for (let i = methodStart; i < content.length; i++) {
    const char = content[i]
    if (char === '(') inParens++
    else if (char === ')') inParens--
    else if (char === '{' && inParens === 0) {
      methodEnd = i
      break
    }
  }
  
  return content.substring(methodStart, methodEnd)
}

/**
 * 提取参数类型
 */
function extractParameters(signature: string): string[] {
  const paramsMatch = signature.match(/\(([^)]+)\)/)
  if (!paramsMatch) return []
  
  const paramsStr = paramsMatch[1]
  
  // 分割参数,考虑泛型和嵌套类型
  const params: string[] = []
  let current = ''
  let depth = 0
  
  for (let i = 0; i < paramsStr.length; i++) {
    const char = paramsStr[i]
    if (char === '<' || char === '{' || char === '(') {
      depth++
    } else if (char === '>' || char === '}' || char === ')') {
      depth--
    } else if (char === ',' && depth === 0) {
      params.push(current.trim())
      current = ''
      continue
    }
    current += char
  }
  if (current.trim()) {
    params.push(current.trim())
  }
  
  // 过滤掉 _event 和 event 参数,只保留实际参数
  return params
    .filter(p => !p.startsWith('_event') && !p.startsWith('event:'))
    .map(p => {
      // 提取参数名和类型
      const match = p.match(/(\w+)(\?)?:\s*(.+)/)
      if (match) {
        const paramName = match[1]
        const optional = match[2] || ''
        const paramType = match[3].trim()
        return `${paramName}${optional}: ${paramType}`
      }
      return p
    })
    .filter(p => p.length > 0)
}

/**
 * 提取操作描述
 */
function extractOperation(content: string, index: number): string | undefined {
  // 扩大搜索范围到 500 字符
  const beforeMatch = content.substring(Math.max(0, index - 500), index)
  
  // 首先尝试从装饰器参数中提取 operation
  const operationMatch = beforeMatch.match(/operation:\s*['"]([^'"]+)['"]/)
  if (operationMatch) {
    return operationMatch[1]
  }
  
  // 如果没有找到,尝试从方法上方最近的注释中提取(忽略类注释)
  // 查找最后一个注释块,避免提取到类的注释
  const comments = beforeMatch.match(/\/\*\*[\s\S]*?\*\//g)
  if (comments && comments.length > 0) {
    const lastComment = comments[comments.length - 1]
    const descMatch = lastComment.match(/\/\*\*\s*\n\s*\*\s*([^\n*]+)/)
    if (descMatch) {
      const desc = descMatch[1].trim()
      // 过滤掉类级别的注释(通常包含"模块"、"控制器"等关键词)
      if (!desc.includes('模块') && !desc.includes('控制器') && !desc.includes('使用装饰器')) {
        return desc
      }
    }
  }
  
  return undefined
}

/**
 * 提取 IPC 类型
 */
function extractIpcType(content: string, index: number): 'invoke' | 'send' | 'on' | undefined {
  // 扩大搜索范围到 500 字符
  const beforeMatch = content.substring(Math.max(0, index - 500), index)
  
  // 从装饰器参数中提取 type
  const typeMatch = beforeMatch.match(/type:\s*['"](\w+)['"]/)
  if (typeMatch) {
    const type = typeMatch[1]
    if (type === 'invoke' || type === 'send' || type === 'on') {
      return type
    }
  }
  
  // 默认使用 invoke
  return 'invoke'
}

/**
 * 扫描所有控制器文件
 */
function scanControllers(): Map<string, { handlers: HandlerMetadata[], imports: Set<string> }> {
  const controllersMap = new Map<string, { handlers: HandlerMetadata[], imports: Set<string> }>()
  
  const scanDirs = [
    'src/main/modules',
    'src/main/libs'
  ]
  
  function scanDir(dir: string) {
    if (!fs.existsSync(dir)) return
    
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      
      if (entry.isDirectory()) {
        scanDir(fullPath)
      } else if (entry.name === 'controller.ts' || entry.name.endsWith('.controller.ts')) {
        const info = parseControllerFile(fullPath)
        if (info && info.handlers.length > 0) {
          // 按模块分组 (settings, window, clipboard 等)
          const moduleName = extractModuleName(info.name)
          if (!controllersMap.has(moduleName)) {
            controllersMap.set(moduleName, { handlers: [], imports: new Set() })
          }
          const moduleData = controllersMap.get(moduleName)!
          moduleData.handlers.push(...info.handlers)
          info.imports.forEach(imp => moduleData.imports.add(imp))
        }
      }
    }
  }
  
  scanDirs.forEach(scanDir)
  return controllersMap
}

/**
 * 从控制器名提取模块名和前缀
 */
function extractModuleName(controllerName: string): string {
  // SettingsController -> settings
  // WindowController -> window
  return controllerName
    .replace(/Controller$/, '')
    .replace(/^([A-Z])/, (m) => m.toLowerCase())
    .replace(/([A-Z])/g, (m) => '-' + m.toLowerCase())
}

/**
 * 生成完整的 channel 名称: prefix:methodName
 * prefix 使用 kebab-case, methodName 保持驼峰
 */
function generateChannel(controllerName: string, methodName: string): string {
  const prefix = extractModuleName(controllerName)
  return `${prefix}:${methodName}`
}

/**
 * 生成 API 文件内容
 */
function generateApiFile(moduleName: string, handlers: HandlerMetadata[], imports: Set<string>): string {
  const camelModuleName = moduleName.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
  
  // 检查需要导入的函数类型
  const usedTypes = new Set<string>()
  handlers.forEach(h => {
    const type = h.type || 'invoke'
    usedTypes.add(type)
  })
  
  // 生成导入语句
  const typeImports = Array.from(imports).filter(imp => imp !== 'IPC_CHANNELS')
  const ipcImports = Array.from(usedTypes).join(', ')
  let importStatement = `import { ${ipcImports} } from './interceptor'\n`
  if (typeImports.length > 0) {
    importStatement += `import type { ${typeImports.join(', ')} } from '@shared/types'\n`
  }
  importStatement += '\n'
  
  let content = `/**
 * ${moduleName.charAt(0).toUpperCase() + moduleName.slice(1)} API
 * 自动生成 - 请勿手动修改
 */

${importStatement}export const ${camelModuleName}Api = {
`
  
  for (const handler of handlers) {
    const methodName = handler.methodName
    const channel = generateChannel(handler.controllerName, handler.methodName)
    const operation = handler.operation || methodName
    const params = handler.params.join(', ')
    const returnType = handler.returnType
    const ipcType = handler.type || 'invoke'
    
    // 提取参数名(不含类型)用于传递
    const paramNames = handler.params.map(p => {
      const match = p.match(/^(\w+)/)
      return match ? match[1] : ''
    }).filter(Boolean).join(', ')
    
    // 根据 IPC 类型生成不同的方法
    switch (ipcType) {
      case 'invoke':
        // invoke: 返回 Promise
        content += `  /**
   * ${operation}
   */
  ${methodName}: (${params})${returnType !== 'any' ? `: Promise<${returnType}>` : ': Promise<any>'} => {
    return invoke('${channel}'${paramNames ? ', ' + paramNames : ''})
  },

`
        break
        
      case 'send':
        // send: 不返回值
        content += `  /**
   * ${operation}
   */
  ${methodName}: (${params}): void => {
    send('${channel}'${paramNames ? ', ' + paramNames : ''})
  },

`
        break
        
      case 'on':
        // on: 返回取消订阅函数
        content += `  /**
   * ${operation}
   */
  ${methodName}: (callback: (data: ${returnType !== 'any' ? returnType : 'any'}) => void): (() => void) => {
    return on('${channel}', callback)
  },

`
        break
    }
  }
  
  content += `}\n`
  
  return content
}

/**
 * 生成索引文件
 */
function generateIndexFile(modules: string[]): string {
  let content = `/**
 * API 统一导出
 * 自动生成 - 请勿手动修改
 */

`
  
  modules.forEach((module) => {
    const camelName = module.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    content += `export { ${camelName}Api } from './${module}'\n`
  })
  
  return content
}

/**
 * 主函数
 */
function main() {
  console.log('🚀 开始生成 API 文件...')
  
  // 扫描控制器
  const controllersMap = scanControllers()
  
  if (controllersMap.size === 0) {
    console.log('❌ 未找到任何控制器')
    return
  }
  
  console.log(`✅ 发现 ${controllersMap.size} 个模块`)
  
  // 创建输出目录
  const outputDir = 'src/renderer/src/api'
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }
  
  // 生成各模块 API 文件
  const modules: string[] = []
  for (const [moduleName, moduleData] of controllersMap) {
    const apiContent = generateApiFile(moduleName, moduleData.handlers, moduleData.imports)
    const outputPath = path.join(outputDir, `${moduleName}.ts`)
    fs.writeFileSync(outputPath, apiContent, 'utf-8')
    modules.push(moduleName)
    console.log(`  📝 生成 ${moduleName}.ts (${moduleData.handlers.length} 个方法)`)
  }
  
  // 生成索引文件
  const indexContent = generateIndexFile(modules)
  fs.writeFileSync(path.join(outputDir, 'index.ts'), indexContent, 'utf-8')
  console.log(`  📝 生成 index.ts`)
  
  console.log('✨ API 文件生成完成!')
  console.log(`📂 输出目录: ${outputDir}`)
}

main()
