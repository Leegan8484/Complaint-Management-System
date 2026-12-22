
pipeline {
    agent any

    environment {
        BACKEND_IMAGE = "leegan02/complaint-backend"
        FRONTEND_IMAGE = "leegan02/complaint-frontend"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo 'Source code downloaded from GitHub'
            }
        }

        stage('Build Backend') {
            steps {
                sh '''
                    docker build -t $BACKEND_IMAGE:$BUILD_NUMBER ./backend
                    docker tag $BACKEND_IMAGE:$BUILD_NUMBER $BACKEND_IMAGE:latest
                '''
            }
        }

        stage('Build Frontend') {
            steps {
                sh '''
                    docker build -t $FRONTEND_IMAGE:$BUILD_NUMBER ./frontend
                    docker tag $FRONTEND_IMAGE:$BUILD_NUMBER $FRONTEND_IMAGE:latest
                '''
            }
        }

        stage('Push Images') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-token',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login \
                        -u "$DOCKER_USER" --password-stdin

                        docker push $BACKEND_IMAGE:$BUILD_NUMBER
                        docker push $BACKEND_IMAGE:latest

                        docker push $FRONTEND_IMAGE:$BUILD_NUMBER
                        docker push $FRONTEND_IMAGE:latest

                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                    export KUBECONFIG=/var/lib/jenkins/.kube/config

                    kubectl set image deployment/complaint-backend \
                    backend=$BACKEND_IMAGE:$BUILD_NUMBER

                    kubectl set image deployment/complaint-frontend \
                    frontend=$FRONTEND_IMAGE:$BUILD_NUMBER

                    kubectl rollout status deployment/complaint-backend
                    kubectl rollout status deployment/complaint-frontend
                '''
            }
        }
    }

    post {
        success {
            echo 'CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'CI/CD pipeline failed. Check the console output.'
        }
    }
}
