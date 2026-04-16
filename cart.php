<?php
// For demo purposes, always return success
header('Content-Type: application/json');
echo json_encode(['status' => 'success']);
?>