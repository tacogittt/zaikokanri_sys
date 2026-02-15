import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user?.id ?? '')
    .single()

  const isAdmin = currentProfile?.role === 'admin'

  const { data: profiles } = isAdmin
    ? await supabase.from('profiles').select('id, name, role, created_at')
    : { data: null }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">設定</h1>
        <p className="text-gray-500 mt-1">アカウント・ユーザー管理</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">ログイン情報</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">メールアドレス：</span>
            <span className="text-sm font-medium">{user?.email ?? '-'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">権限：</span>
            <Badge variant={isAdmin ? 'default' : 'secondary'}>
              {isAdmin ? '管理者' : '一般ユーザー'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {isAdmin ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ユーザー一覧（管理者専用）</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名前</TableHead>
                  <TableHead>権限</TableHead>
                  <TableHead>登録日</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!profiles || profiles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                      ユーザーデータがありません
                    </TableCell>
                  </TableRow>
                ) : (
                  profiles.map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell>{profile.name ?? '未設定'}</TableCell>
                      <TableCell>
                        <Badge variant={profile.role === 'admin' ? 'default' : 'secondary'}>
                          {profile.role === 'admin' ? '管理者' : '一般'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(profile.created_at).toLocaleDateString('ja-JP')}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-gray-500">
            ユーザー一覧は管理者のみ閲覧できます
          </CardContent>
        </Card>
      )}
    </div>
  )
}
