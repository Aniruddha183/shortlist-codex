"""Offline tests. All network calls to OpenAI are mocked."""
import io
import json
import unittest
from unittest.mock import patch
import server

class CoachTests(unittest.TestCase):
    def test_response(self):
        for mode in server.TASKS:
            with self.subTest(mode=mode), patch.object(server, "KEY", "dummy"), patch.object(server,"urlopen") as post:
                post.return_value = io.BytesIO(b'{"output":[{"type":"reasoning"},{"content":[{"type":"output_text","text":"Practice"}]}]}')
                result = server.coach(dict(mode=mode,role="Designer",description="Figma",resume="Design"))
                self.assertEqual(result,"Practice")
                request = post.call_args.args[0]
                body = json.loads(request.data)
                self.assertFalse(body["store"])
                self.assertIn(server.TASKS[mode],body["instructions"])
                self.assertEqual(json.loads(body["input"])["resume"],"Design")
                self.assertNotIn("dummy",str(body))

    def test_origin(self):
        request = server.App.__new__(server.App)
        request.server = type("Test",(),{"server_port":8765})
        request.headers = {"Host":"127.0.0.1:8765","Origin":"https://example.org"}
        self.assertFalse(request.authorized())
        request.headers["Origin"]="http://127.0.0.1:8765"
        self.assertTrue(request.authorized())
        request.headers["Host"]="example.org"
        self.assertFalse(request.authorized())

if __name__ == "__main__":
    unittest.main()
