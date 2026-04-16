<?php
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

foreach($data as $item){
  $name = $item['name'];
  $price = $item['price'];

  $sql = "INSERT INTO orders (product, price) VALUES ('$name', '$price')";
  $conn->query($sql);
}

echo "Success";
?>