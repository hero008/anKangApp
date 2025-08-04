import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    FlatList
} from 'react-native'
import Header from '../../component/header'
import Api from '../../api/api'
import util from '../../common/utils'
import Loading from '../../component/loading'
import HTML from 'react-native-render-html'

// 消息通知详情
export default class articleDetail extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            articleData: null
        }
    }

    componentDidMount() {
        this.getData()
    }

    getData() {
        this.setState({ isLoading: true })
        let params = this.props.route.params
        let obj={}
        if(params.article_id){
            obj.id =  params.article_id
        }
        if(params.title){
            obj.article_title =  params.title
        }
        Api.getArticleData(obj).then(res => {
            this.setState({ isLoading: false })
            if(res.status==0){
                this.setState({
                    articleData: res.data
                })
            }else{
                util.onToast('内容不存在')
                this.props.navigation.pop()
            }
        })
    }

    render() {
        let params = this.props.route.params
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: params.title || '文章详情' }} />
                {
                    this.state.articleData ?
                        <ScrollView style={{ flex: 1, padding: 15 }}>
                            <HTML
                                html={this.state.articleData.pc_content}
                            />
                        </ScrollView> : null
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({

})